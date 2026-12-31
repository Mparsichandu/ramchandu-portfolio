'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { PROFILE } from '../data/portfolio';

interface CinematicIntroProps {
  onComplete: () => void;
  leaving: boolean;
}

// Split matching the exact video mechanics:
// Left catapult (-62°):  R A M   (like ROOB)
// Center bridge (from !): C      (like A emerging upright from the ! bar)
// Right catapult (+62°): H A N D U (like KUMAR)
const NAME_LEFT = ['R', 'A', 'M'];
const NAME_CENTER = 'C';
const NAME_RIGHT = ['H', 'A', 'N', 'D', 'U'];

// Exact 9-to-9 vertical squash morph: RAMCHANDU -> PORTFOLIO
const FROM_WORD = ['R', 'A', 'M', 'C', 'H', 'A', 'N', 'D', 'U'];
const TO_WORD = ['P', 'O', 'R', 'T', 'F', 'O', 'L', 'I', 'O'];

interface Particle {
  x: number;
  y: number;
  tx: number;
  ty: number;
  colX: number;
  colY: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phaseOffset: number;
  driftSpeed: number;
  swirlAngle: number;
  swirlRad: number;
  isLime: boolean;
  settleStart: number;
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete, leaving }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLSpanElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const barPivotRef = useRef<HTMLDivElement | null>(null);
  const bangWrapRef = useRef<HTMLDivElement | null>(null);
  const leftRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const centerRef = useRef<HTMLSpanElement | null>(null);
  const rightRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const nameStageRef = useRef<HTMLDivElement | null>(null);
  const morphStageRef = useRef<HTMLDivElement | null>(null);
  const morphRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const topBarRef = useRef<HTMLDivElement | null>(null);
  const subBarRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [phase, setPhase] = useState<'kinetic' | 'hero'>('kinetic');
  const doneRef = useRef(false);
  const leavingRef = useRef(leaving);
  const particleStartRef = useRef<number | null>(null);
  const startParticlesRef = useRef<(() => void) | null>(null);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    leavingRef.current = leaving;
  }, [leaving]);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    tlRef.current?.kill();
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
    }
  }, [finish]);

  // High-density stipple vortex portrait matching video timestamps 00:08.3 -> 00:12.0
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let alive = true;
    let particles: Particle[] = [];

    const setupSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    const { w: initW, h: initH } = setupSize();

    // 6 pre-allocated color/alpha buckets -> ZERO per-particle GC allocations & 6 draw calls/frame!
    const BUCKET_STYLES = [
      'rgba(242, 240, 232, 0.42)',
      'rgba(242, 240, 232, 0.72)',
      'rgba(242, 240, 232, 0.96)',
      'rgba(199, 255, 62, 0.48)',
      'rgba(199, 255, 62, 0.78)',
      'rgba(199, 255, 62, 0.98)',
    ];
    const buckets: Particle[][] = [[], [], [], [], [], []];

    const samplePortrait = (img: HTMLImageElement, viewW: number, viewH: number) => {
      const off = document.createElement('canvas');
      const isMobile = viewW < 640;

      // Natural relaxed-shoulders crop from /images/avatar-face.jpg (excluding left floating icons)
      const sx = img.width * 0.16;
      const sy = img.height * 0.04;
      const sw = img.width * 0.8;
      const sh = img.height * 0.96;

      // Balanced halftone density (~2.5k–3.8k crisp dots -> silky 60fps everywhere!)
      const sampleW = isMobile ? 74 : 112;
      const sampleH = Math.round(sampleW * (sh / sw));
      off.width = sampleW;
      off.height = sampleH;
      const octx = off.getContext('2d');
      if (!octx) return [];

      octx.drawImage(img, sx, sy, sw, sh, 0, 0, sampleW, sampleH);
      const data = octx.getImageData(0, 0, sampleW, sampleH).data;

      const targetH = Math.min(viewH * (isMobile ? 0.56 : 0.79), 735);
      const targetW = targetH * (sw / sh);
      const ox = (viewW - targetW) / 2;
      const oy = viewH * (isMobile ? 0.14 : 0.065);

      const cx = viewW / 2;
      const out: Particle[] = [];

      for (let py = 0; py < sampleH; py++) {
        for (let px = 0; px < sampleW; px++) {
          const idx = (py * sampleW + px) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const nx = px / sampleW;
          const ny = py / sampleH;

          // Exclude tiny far-left floating icon pixels above shoulder
          if (nx < 0.14 && ny < 0.82 && ny > 0.34) continue;

          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          if (lum < 0.115) continue;

          // Edge contrast boost so glasses, hair wisps, eyebrows & smile pop sharply
          let edge = 0;
          if (px > 0 && px < sampleW - 1 && py > 0 && py < sampleH - 1) {
            const idxL = (py * sampleW + (px - 1)) * 4;
            const idxR = (py * sampleW + (px + 1)) * 4;
            const idxU = ((py - 1) * sampleW + px) * 4;
            const idxD = ((py + 1) * sampleW + px) * 4;
            const lL = (data[idxL] + data[idxL + 1] + data[idxL + 2]) / 765;
            const lR = (data[idxR] + data[idxR + 1] + data[idxR + 2]) / 765;
            const lU = (data[idxU] + data[idxU + 1] + data[idxU + 2]) / 765;
            const lD = (data[idxD] + data[idxD + 1] + data[idxD + 2]) / 765;
            edge = Math.min(1, (Math.abs(lR - lL) + Math.abs(lD - lU)) * 2.6);
          }

          const score = Math.min(1, Math.pow(lum, 0.85) * 0.9 + edge * 0.7);
          const keepProb = score > 0.18 ? 0.36 + score * 0.62 : 0.08;
          if (Math.random() > keepProb) continue;

          // Soft bottom torso dissolve behind giant PORTFOLIO
          if (ny > 0.86 && Math.random() > (1 - ny) / 0.14) continue;

          const jx = (Math.random() - 0.5) * 2.0;
          const jy = (Math.random() - 0.5) * 2.0;
          const tx = ox + ((px + (py % 2) * 0.5) / sampleW) * targetW + jx;
          const ty = oy + (py / sampleH) * targetH + jy;

          const colSpread = (Math.random() - 0.5) * (isMobile ? 160 : 320);
          const colX = cx + colSpread * (0.28 + Math.random() * 0.72);
          const colY = viewH * (0.14 + Math.random() * 0.72);

          const isLime =
            (edge > 0.34 && Math.random() < 0.36) ||
            (lum > 0.74 && Math.random() < 0.12) ||
            Math.random() < 0.05;

          const size = (isMobile ? 1.85 : 2.15) + score * (isMobile ? 1.4 : 1.7);
          const alpha = Math.min(1, 0.32 + score * 0.68) * (ny > 0.78 ? 1 - (ny - 0.78) * 2.9 : 1);

          out.push({
            x: colX,
            y: colY,
            tx,
            ty,
            colX,
            colY,
            vx: 0,
            vy: 0,
            r: size,
            alpha,
            phaseOffset: Math.random() * Math.PI * 2,
            driftSpeed: 1.0 + Math.random() * 1.4,
            swirlAngle: Math.random() * Math.PI * 2,
            swirlRad: 24 + Math.random() * (isMobile ? 100 : 175),
            isLime,
            // Much snappier render-in: locks briskly between 0.35s and 1.25s!
            settleStart: 0.35 + Math.random() * 0.65 + (1 - ny) * 0.25,
          });
        }
      }
      return out;
    };

    const img = new Image();
    img.src = '/images/avatar-face.jpg';
    img.onload = () => {
      if (!alive) return;
      particles = samplePortrait(img, initW, initH);
    };

    const onResize = () => {
      const { w, h } = setupSize();
      if (img.complete && img.naturalWidth > 0) {
        particles = samplePortrait(img, w, h);
      }
    };
    window.addEventListener('resize', onResize);

    const onMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const tick = (now: number) => {
      if (!alive || leavingRef.current) return;
      raf = requestAnimationFrame(tick);

      const startedAt = particleStartRef.current;
      if (startedAt === null || particles.length === 0) return;

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const t = (now - startedAt) / 1000;
      const ptr = pointerRef.current;
      const h88 = h * 0.88;
      const h04 = h * 0.04;

      for (let b = 0; b < 6; b++) buckets[b].length = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (t < p.settleStart) {
          const dustFade = Math.min(1, Math.max(0, (t - p.phaseOffset * 0.06) / 0.35));
          if (dustFade <= 0) continue;
          const swirlX = Math.sin(t * p.driftSpeed + p.swirlAngle) * p.swirlRad * 0.38;
          p.x = p.colX + swirlX;
          p.y = (((p.colY - t * 62 * p.driftSpeed) % h88) + h88) % h88 + h04;
          buckets[p.isLime ? 3 : 0].push(p);
          continue;
        }

        const conv = Math.min(1, (t - p.settleStart) / 0.72);
        const e = easeInOutCubic(conv);

        if (conv < 1) {
          const vortexFade = Math.pow(1 - conv, 1.7);
          const ang = p.swirlAngle + (1 - conv) * 3.2;
          const wx = Math.cos(ang) * p.swirlRad * 0.44 * vortexFade;
          const wy = Math.sin(ang) * p.swirlRad * 0.22 * vortexFade;
          p.x += (p.tx + wx - p.x) * (0.14 + e * 0.26);
          p.y += (p.ty + wy - p.y) * (0.14 + e * 0.26);
        } else {
          const floatX = Math.sin(t * 1.1 + p.phaseOffset) * 0.4;
          const floatY = Math.cos(t * 0.95 + p.phaseOffset) * 0.4;
          let fx = (p.tx + floatX - p.x) * 0.18;
          let fy = (p.ty + floatY - p.y) * 0.18;

          if (ptr.active) {
            const dx = p.x - ptr.x;
            const dy = p.y - ptr.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 8800 && distSq > 1) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / 94) * 5.2;
              fx += (dx / dist) * force;
              fy += (dy / dist) * force;
            }
          }

          p.vx = (p.vx + fx) * 0.72;
          p.vy = (p.vy + fy) * 0.72;
          p.x += p.vx;
          p.y += p.vy;
        }

        const level = p.alpha > 0.72 ? 2 : p.alpha > 0.44 ? 1 : 0;
        buckets[(p.isLime ? 3 : 0) + level].push(p);
      }

      // Draw all ~3,000 stipple dots in just 6 GPU-batched fill() calls!
      for (let b = 0; b < 6; b++) {
        const list = buckets[b];
        if (list.length === 0) continue;
        ctx.fillStyle = BUCKET_STYLES[b];
        ctx.beginPath();
        for (let i = 0; i < list.length; i++) {
          const p = list[i];
          const s = p.r;
          ctx.rect(p.x - s * 0.5, p.y - s * 0.5, s, s);
        }
        ctx.fill();
      }
    };

    // Only spin up the RAF loop when hero particle phase begins (zero wasted frames in 0..8s!)
    startParticlesRef.current = () => {
      if (!raf && alive) {
        raf = requestAnimationFrame(tick);
      }
    };

    return () => {
      alive = false;
      startParticlesRef.current = null;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  // Exact 1:1 Reference Video Timeline (0.00s -> 13.4s)
  useEffect(() => {
    const root = rootRef.current;
    const dot = dotRef.current;
    const bar = barRef.current;
    const barPivot = barPivotRef.current;
    const bangWrap = bangWrapRef.current;
    const nameStage = nameStageRef.current;
    const morphStage = morphStageRef.current;
    const topBar = topBarRef.current;
    const subBar = subBarRef.current;
    const centerEl = centerRef.current;

    if (
      !root ||
      !dot ||
      !bar ||
      !barPivot ||
      !bangWrap ||
      !nameStage ||
      !morphStage ||
      !topBar ||
      !subBar ||
      !centerEl
    ) {
      return;
    }

    const leftEls = leftRefs.current.filter(Boolean) as HTMLSpanElement[];
    const rightEls = rightRefs.current.filter(Boolean) as HTMLSpanElement[];
    const morphEls = morphRefs.current.filter(Boolean) as HTMLSpanElement[];

    const isMobile = window.innerWidth < 640;
    const slideDownY = isMobile ? '22vh' : '25vh';
    const dotRestY = isMobile ? 54 : 88; // dot rests slightly below vertical center (exact 00:01.0)

    // Clean initial state at t=0 (matches pure CSS opacity:0 defaults — zero FOUC!)
    gsap.set(bangWrap, { y: dotRestY, opacity: 1 });
    gsap.set(dot, { y: -window.innerHeight * 0.68, scaleX: 1, scaleY: 1, opacity: 1 });
    gsap.set(barPivot, { rotation: 0, x: 0, y: 0, opacity: 1 });
    gsap.set(bar, { y: -window.innerHeight * 0.72, scaleY: 1, opacity: 0 });
    gsap.set([...leftEls, centerEl, ...rightEls], { opacity: 0 });
    gsap.set(nameStage, { opacity: 1, scale: 1 });
    gsap.set(morphStage, { opacity: 0, y: 0, scale: 1 });
    gsap.set(topBar, { opacity: 0, y: -12 });
    gsap.set(subBar, { opacity: 0, y: 12 });

    const tl = gsap.timeline();
    tlRef.current = tl;

    // ------------------------------------------------------------------
    // 0.00s -> 1.45s: Glowing Dot drops smoothly from top & settles softly
    // ------------------------------------------------------------------
    tl.to(
      dot,
      {
        y: 0,
        duration: 0.72,
        ease: 'bounce.out',
      },
      0.08
    )
      // Gentle living floating pulse while waiting for the bar (00:00.8 -> 00:01.5)
      .to(
        dot,
        {
          scale: 1.09,
          duration: 0.34,
          yoyo: true,
          repeat: 1,
          ease: 'sine.inOut',
        },
        0.82
      )

      // ------------------------------------------------------------------
      // 1.50s -> 2.15s: Metallic Bar DROPS from the top & strikes the dot!
      // ------------------------------------------------------------------
      .set(bar, { opacity: 1 }, 1.5)
      .to(
        bar,
        {
          y: 0,
          duration: 0.42,
          ease: 'power3.in',
        },
        1.5
      )
      // Sympathetic impact recoil on dot + bar bounce settling into `!`
      .to(
        dot,
        {
          y: 12,
          scaleX: 1.24,
          scaleY: 0.78,
          duration: 0.08,
          ease: 'power2.out',
        },
        1.92
      )
      .to(
        dot,
        {
          y: 0,
          scaleX: 1,
          scaleY: 1,
          duration: 0.24,
          ease: 'elastic.out(1.2, 0.5)',
        },
        2.0
      )
      .to(
        bar,
        {
          y: -14,
          duration: 0.12,
          ease: 'power2.out',
        },
        1.92
      )
      .to(
        bar,
        {
          y: 0,
          duration: 0.18,
          ease: 'power2.inOut',
        },
        2.04
      )

      // ------------------------------------------------------------------
      // 2.25s -> 3.65s: LEFT PENDULUM (-62°) -> Domino-tumbles R A M!
      // ------------------------------------------------------------------
      .to(
        barPivot,
        {
          rotation: -24,
          duration: 0.2,
          ease: 'power2.in',
        },
        2.25
      )
      .to(
        barPivot,
        {
          rotation: -62,
          duration: 0.22,
          ease: 'power2.out',
        },
        2.45
      )
      // Bar briefly flashes off as letters R A M explode out along the -62° diagonal
      .to(bar, { opacity: 0.15, duration: 0.12 }, 2.66)
      // Domino tumble out right-to-left (M first near dot, then A, then R tumbling overhead!)
      .fromTo(
        leftEls,
        {
          opacity: 0,
          scale: 0.55,
          x: (i) => (2 - i) * (isMobile ? 28 : 56) + (isMobile ? 38 : 92),
          y: (i) => (i === 0 ? -36 : i === 1 ? -10 : 12),
          rotation: (i) => (i === 0 ? -108 : i === 1 ? -76 : -48),
        },
        {
          opacity: 1,
          scale: 1,
          x: 0,
          y: 0,
          rotation: 0,
          duration: 0.72,
          stagger: { each: 0.11, from: 'end' },
          ease: 'back.out(1.45)',
        },
        2.7
      )
      // Bar snaps back upright at 3.15s and continues swinging RIGHT (+62°)
      .to(bar, { opacity: 1, duration: 0.14 }, 3.12)
      .to(
        barPivot,
        {
          rotation: 0,
          duration: 0.22,
          ease: 'power2.in',
        },
        3.12
      )
      .to(
        barPivot,
        {
          rotation: 62,
          duration: 0.28,
          ease: 'power2.out',
        },
        3.34
      )

      // ------------------------------------------------------------------
      // 3.65s -> 4.95s: RIGHT PENDULUM (+62°) -> Fan-tumbles H A N D U
      // & Center Bridge Letter 'C' pops directly out of the `!` bar!
      // ------------------------------------------------------------------
      .to(bar, { opacity: 0.12, duration: 0.12 }, 3.64)
      .fromTo(
        rightEls,
        {
          opacity: 0,
          scale: 0.52,
          x: (i) => -i * (isMobile ? 22 : 44) - (isMobile ? 20 : 48),
          y: (i) => (i === 4 ? -48 : i % 2 === 0 ? 14 : -22),
          rotation: (i) => (i === 4 ? 115 : i === 2 ? -64 : 78 - i * 12),
        },
        {
          opacity: 1,
          scale: 1,
          x: 0,
          y: 0,
          rotation: 0,
          duration: 0.76,
          stagger: 0.085,
          ease: 'back.out(1.42)',
        },
        3.68
      )
      // Center bridge letter 'C' swings directly up from the `!` bar position (exact 00:04.6!)
      .to(bar, { opacity: 0, duration: 0.14 }, 4.28)
      .fromTo(
        centerEl,
        {
          opacity: 0,
          scale: 0.45,
          y: isMobile ? 30 : 52,
          rotation: -68,
        },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          rotation: 0,
          duration: 0.58,
          ease: 'back.out(1.75)',
        },
        4.32
      )
      // Glowing dot shrinks gracefully underneath the locking 'C'
      .to(
        dot,
        {
          scale: 0,
          opacity: 0,
          duration: 0.28,
          ease: 'power2.in',
        },
        4.52
      )
      // Tiny unified settle pop on full RAMCHANDU word (00:05.000)
      .to(
        nameStage,
        {
          scale: 1.028,
          duration: 0.14,
          yoyo: true,
          repeat: 1,
          ease: 'power2.out',
        },
        4.92
      )

      // ------------------------------------------------------------------
      // 5.15s -> 6.65s: EXACT VERTICAL scaleY SQUASH MORPH (RAMCHANDU -> PORTFOLIO)
      // ------------------------------------------------------------------
      .set(morphStage, { opacity: 1 }, 5.14)
      .set(nameStage, { opacity: 0 }, 5.14);

    morphEls.forEach((el, i) => {
      const start = 5.14 + i * 0.125;
      tl.to(
        el,
        {
          scaleY: 0.03,
          scaleX: 1.12,
          duration: 0.14,
          ease: 'power2.in',
          onComplete: () => {
            el.textContent = TO_WORD[i];
          },
        },
        start
      ).to(
        el,
        {
          scaleY: 1,
          scaleX: 1,
          duration: 0.24,
          ease: 'back.out(1.75)',
        },
        start + 0.14
      );
    });

    // ------------------------------------------------------------------
    // 6.65s -> 8.60s: Hold PORTFOLIO, glide down to lower third, reveal labels & top bar
    // ------------------------------------------------------------------
    tl.to(
      morphStage,
      {
        y: slideDownY,
        scale: isMobile ? 1.02 : 1.06,
        duration: 0.78,
        ease: 'power3.inOut',
      },
      6.92
    )
      .to(
        subBar,
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: 'power2.out',
        },
        7.12
      )
      .to(
        topBar,
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          ease: 'power2.out',
        },
        7.78
      )
      // ------------------------------------------------------------------
      // 8.20s+: Vortex dust column rises -> converges into Ram Chandu halftone portrait!
      // Stays open here indefinitely until the user explicitly clicks "Enter Portfolio →"
      // ------------------------------------------------------------------
      .call(
        () => {
          setPhase('hero');
          particleStartRef.current = performance.now();
          startParticlesRef.current?.();
        },
        undefined,
        8.2
      );

    return () => {
      tl.kill();
    };
  }, [finish]);

  // Allow keyboard Enter / Space to enter once user chooses to proceed
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape') {
        finish();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finish]);

  return (
    <div
      ref={rootRef}
      className={`c-intro ${leaving ? 'leave' : ''}`}
      role="dialog"
      aria-label="Ram Chandu portfolio intro animation"
    >
      {/* Pure dark obsidian spotlight echoing reference video + subtle lime ambiance */}
      <div className="c-intro-bg" aria-hidden="true" />

      {/* Tornado Dust Column -> High-Density Halftone Stipple Portrait */}
      <canvas ref={canvasRef} className="c-intro-canvas" aria-hidden="true" />

      {/* Top Navigation Bar fading in at 00:08 */}
      <div ref={topBarRef} className="c-intro-top">
        <span className="c-intro-brand">
          {PROFILE.brandPrefix.toUpperCase()}
          <i aria-hidden="true" />
          {PROFILE.brandExt.toUpperCase()}
        </span>
        <nav className="c-intro-nav" aria-label="Intro navigation preview">
          <span>HOME</span>
          <span>ABOUT</span>
          <span>CAPABILITIES</span>
          <span>PROJECTS</span>
          <span>CONTACT</span>
        </nav>
      </div>

      {/* Center Kinetic Stage */}
      <div className="c-intro-stage">
        {/* Drop Dot + Pendulum Exclamation Bar (`!`) pivoted right on dot center */}
        <div ref={bangWrapRef} className="c-intro-bang" aria-hidden="true">
          <div ref={barPivotRef} className="c-intro-bar-pivot">
            <span ref={barRef} className="c-intro-bar" />
          </div>
          <span ref={dotRef} className="c-intro-dot" />
        </div>

        {/* Name Formation: RAM | C (center bridge) | HANDU */}
        <div ref={nameStageRef} className="c-intro-name" aria-hidden="true">
          <div className="c-intro-half">
            {NAME_LEFT.map((ch, i) => (
              <span
                key={`l-${i}`}
                ref={(el) => {
                  leftRefs.current[i] = el;
                }}
                className="c-intro-glyph"
              >
                {ch}
              </span>
            ))}
          </div>
          <span ref={centerRef} className="c-intro-glyph c-intro-center-glyph">
            {NAME_CENTER}
          </span>
          <div className="c-intro-half">
            {NAME_RIGHT.map((ch, i) => (
              <span
                key={`r-${i}`}
                ref={(el) => {
                  rightRefs.current[i] = el;
                }}
                className="c-intro-glyph"
              >
                {ch}
              </span>
            ))}
          </div>
        </div>

        {/* 9-to-9 Vertical Squash Morph: RAMCHANDU -> PORTFOLIO */}
        <div ref={morphStageRef} className="c-intro-morph">
          <div className="c-intro-word" aria-label="Portfolio">
            {FROM_WORD.map((ch, i) => (
              <span
                key={`m-${i}`}
                ref={(el) => {
                  morphRefs.current[i] = el;
                }}
                className="c-intro-glyph c-intro-portfolio-glyph"
              >
                {ch}
              </span>
            ))}
          </div>

          <div ref={subBarRef} className="c-intro-sub">
            <div className="c-intro-id">
              <strong>{PROFILE.shortName}</strong>
              <span>{PROFILE.role}</span>
            </div>
            <button
              type="button"
              className={`c-intro-cta ${phase === 'hero' ? 'ready' : ''}`}
              onClick={finish}
            >
              Enter Portfolio →
            </button>
          </div>
        </div>
      </div>

      {phase === 'kinetic' && (
        <button type="button" className="c-intro-skip" onClick={finish}>
          Skip intro →
        </button>
      )}
    </div>
  );
};
