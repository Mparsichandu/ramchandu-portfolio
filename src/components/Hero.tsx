'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAppTransition } from '@/context/TransitionContext';
import { PROFILE } from '@/data/portfolio';
import { Glyph } from './Glyphs';

gsap.registerPlugin(ScrollTrigger);

const ROTATING_WORDS = ['DESIGNER.', 'THINKER.', 'BUILDER.', 'MAKER.', 'CRAFTER.'];

export const Hero: React.FC = () => {
  const [wordIdx, setWordIdx] = useState(0);
  const [avatarHover, setAvatarHover] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<'About Me' | 'Woof woof'>('About Me');
  const { introDone, scrollTo } = useAppTransition();

  const heroRef = useRef<HTMLElement | null>(null);
  const avatarParRef = useRef<HTMLDivElement | null>(null);
  const puppyParRef = useRef<HTMLDivElement | null>(null);
  const laptopParRef = useRef<HTMLDivElement | null>(null);
  const ringRotRef = useRef<SVGSVGElement | null>(null);
  const ringHoverRef = useRef(false);

  // Cursor-following "About Me ↗" speech-pill bubble (exact screenshot match)
  const cursorPillRef = useRef<HTMLDivElement | null>(null);
  const pillPosRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  // 1:1 1600ms rotating word cadence
  useEffect(() => {
    const id = setInterval(() => {
      setWordIdx((i) => (i + 1) % ROTATING_WORDS.length);
    }, 1600);
    return () => clearInterval(id);
  }, []);

  // 1:1 circular stamp RAF rotation: 14 deg/s lerping smoothly to 90 deg/s on hover
  useEffect(() => {
    const svg = ringRotRef.current;
    if (!svg) return;
    let raf = 0;
    let last = performance.now();
    let angle = 0;
    let speed = 14;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = ringHoverRef.current ? 90 : 14;
      speed += (target - speed) * Math.min(1, 4 * dt);
      angle = (angle + speed * dt) % 360;
      svg.style.transform = `rotate(${angle}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Smooth RAF lerp for the floating "About Me ↗" cursor pill bubble
  useEffect(() => {
    const pill = cursorPillRef.current;
    if (!pill) return;
    let raf = 0;
    const tick = () => {
      const p = pillPosRef.current;
      p.x += (p.tx - p.x) * 0.18;
      p.y += (p.ty - p.y) * 0.18;
      pill.style.transform = `translate3d(${p.x - 18}px, ${p.y - 56}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // 1:1 multi-depth pointer parallax (`gsap.quickTo`) + scroll parallax on avatar, puppy, laptop + HeroFade
  useEffect(() => {
    const hero = heroRef.current;
    const av = avatarParRef.current;
    const pup = puppyParRef.current;
    const lap = laptopParRef.current;
    if (!hero || !av || !pup || !lap) return;

    const qAvX = gsap.quickTo(av, 'x', { duration: 1.2, ease: 'power3.out' });
    const qAvY = gsap.quickTo(av, 'y', { duration: 1.2, ease: 'power3.out' });
    const qPupX = gsap.quickTo(pup, 'x', { duration: 0.9, ease: 'power3.out' });
    const qPupY = gsap.quickTo(pup, 'y', { duration: 0.9, ease: 'power3.out' });
    const qLapX = gsap.quickTo(lap, 'x', { duration: 1.0, ease: 'power3.out' });
    const qLapY = gsap.quickTo(lap, 'y', { duration: 1.0, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      qAvX(-26 * nx);
      qAvY(-18 * ny);
      qPupX(-46 * nx);
      qPupY(-30 * ny);
      qLapX(-36 * nx);
      qLapY(-24 * ny);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const smoothstep = (edge0: number, edge1: number, x: number) => {
      const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1, edge1 - edge0)));
      return t * t * (3 - 2 * t);
    };

    const onScroll = () => {
      const wave = document.querySelector<HTMLElement>('.wave');
      const stmt = document.querySelector<HTMLElement>('#statement');
      if (!wave || !stmt) return;
      const vh = window.innerHeight;
      const waveTop = wave.getBoundingClientRect().top + window.scrollY;
      const waveH = wave.offsetHeight;
      const stmtTop = stmt.getBoundingClientRect().top + window.scrollY;

      const mid = waveTop + waveH / 2 - vh / 2;
      const start = Math.max(0, mid - 0.72 * vh);
      const end = Math.max(mid + 1, stmtTop - 0.1 * vh);
      const sy = window.scrollY;

      const n = smoothstep(start, mid, sy);
      const c = smoothstep(mid, end, sy);

      hero.style.opacity = `${Math.max(0, 1 - n)}`;
      wave.style.opacity = `${Math.max(0, (1 - 0.5 * n) * (1 - c))}`;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const ctx = gsap.context(() => {
      gsap.to(av, {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.7 },
      });
      gsap.to(pup, {
        yPercent: -26,
        rotation: -18,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.7 },
      });
      gsap.to(lap, {
        yPercent: -34,
        rotation: 16,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.7 },
      });
    }, hero);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      ctx.revert();
    };
  }, []);

  const scrollToWork = () => scrollTo('#work');
  const scrollToAbout = () => scrollTo('#about');

  const handleAvatarMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    pillPosRef.current.tx = e.clientX;
    pillPosRef.current.ty = e.clientY;
    if (!avatarHover) {
      pillPosRef.current.x = e.clientX;
      pillPosRef.current.y = e.clientY;
      setAvatarHover(true);
    }
  };

  return (
    <section ref={heroRef} className={`hero ${introDone ? 'entered' : ''}`} id="top">
      <div className="wrap hero-inner hero-inner-ref">
        <div className="hero-copy">
          <div className="hero-eyebrow hero-fade">
            <strong>{PROFILE.fullName}</strong>
            <span className="role">{PROFILE.role}</span>
          </div>

          <h1>
            <span className="ln ln-1">
              <span>Clear Flows.</span>
              <span className="gs-swap">
                <Glyph name="sqcirc" />
              </span>
            </span>
            <span className="ln ln-2">
              <span>Sharp Systems.</span>
              <span className="gs-swap">
                <Glyph name="starburst" />
              </span>
            </span>
            <span className="ln ln-3">
              <span>A Real</span>
              <span className="rot-word-wrap">
                <span key={wordIdx} className="rot-word">
                  {ROTATING_WORDS[wordIdx]}
                </span>
              </span>
              <span className="gs-swap">
                <Glyph name="clover" />
              </span>
            </span>
          </h1>
        </div>

        {/* Exact 3-Layer 3D Scene: Realistic Floating Silver Laptop + Arms-Wide Avatar + Flying Dachshund Puppy */}
        <div className="hero-stage hero-stage-3d">
          <button
            type="button"
            className="hero-scene-trigger"
            aria-label="About Me — scroll to About section"
            onClick={scrollToAbout}
            onPointerEnter={(e) => {
              pillPosRef.current = {
                x: e.clientX,
                y: e.clientY,
                tx: e.clientX,
                ty: e.clientY,
              };
              setAvatarHover(true);
            }}
            onPointerMove={handleAvatarMove}
            onPointerLeave={() => setAvatarHover(false)}
          >
            {/* Layer 1: Realistic 3D floating brushed-silver laptop */}
            <div ref={laptopParRef} className="hero-3d-laptop" aria-hidden="true">
              <div className="hero-drop hero-drop-lap">
                <img src="/images/hero-laptop.png" alt="" />
              </div>
            </div>

            {/* Layer 2: Joyful arms-wide 3D designer avatar */}
            <div ref={avatarParRef} className="hero-3d-avatar">
              <div className="hero-drop hero-drop-av">
                <img
                  src="/images/hero-avatar.png"
                  alt="3D character illustration of Ram Chandu with arms raised joyfully"
                />
              </div>
            </div>

            {/* Layer 3: Adorable 3D dachshund puppy flying in front of his shoulder/chest */}
            <div
              ref={puppyParRef}
              className="hero-3d-puppy"
              aria-hidden="true"
              onPointerEnter={() => setHoverLabel('Woof woof')}
              onPointerLeave={() => setHoverLabel('About Me')}
            >
              <div className="hero-drop hero-drop-pup">
                <img src="/images/hero-puppy.png" alt="" />
              </div>
            </div>

            {/* Floating lime accent glyphs matching original screenshot */}
            <span className="hero-acc-glyph g-star" aria-hidden="true">
              <Glyph name="starburst" className="spin-slow" />
            </span>
            <span className="hero-acc-glyph g-clover" aria-hidden="true">
              <Glyph name="clover" className="spin-med" />
            </span>

            {/* Mobile/Touch static pill */}
            <span className="about-static-pill" aria-hidden="true">
              <span className="acp-text">About Me</span>
              <span className="acp-ico">↗</span>
            </span>
          </button>
        </div>
      </div>

      <div className="wrap hero-foot hero-fade">
        <div className="hero-foot-left">
          <p className="say">
            Transforming complex workflows into clear{' '}
            <Glyph name="spark" className="emo-g spin-slow" />, accessible interfaces{' '}
            <Glyph name="clover" className="emo-g spin-med" />, and developer-ready Figma systems{' '}
            <Glyph name="pinwheel" className="emo-g spin-slow" /> grounded in Computer Science.
          </p>
          <div className="hero-ctas">
            <button type="button" className="pill pill-lg pill-solid" onClick={scrollToWork}>
              <span>View selected work</span>
              <span className="pill-arrow rot-135">↗</span>
            </button>
            <Link href="/inquire" data-burst="true" className="pill pill-lg pill-line">
              Tell me about your project or role
            </Link>
          </div>
        </div>

        <button
          type="button"
          className="stamp-ring"
          aria-label="Scroll to selected work"
          onClick={scrollToWork}
          onMouseEnter={() => (ringHoverRef.current = true)}
          onMouseLeave={() => (ringHoverRef.current = false)}
          onFocus={() => (ringHoverRef.current = true)}
          onBlur={() => (ringHoverRef.current = false)}
        >
          <svg
            ref={ringRotRef}
            id="ring-rot"
            viewBox="0 0 160 160"
            className="ring-text-raf"
            aria-hidden="true"
          >
            <defs>
              <path
                id="heroStampCircle"
                d="M 80,80 m -62,0 a 62,62 0 1,1 124,0 a 62,62 0 1,1 -124,0"
              />
            </defs>
            <text
              fill="#f2f0e8"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              letterSpacing="2.4"
            >
              <textPath href="#heroStampCircle" startOffset="0%">
                OPEN FOR UI/UX ROLES ✳ TRICHY GMT+5:30 ✳
              </textPath>
            </text>
          </svg>
          <span className="stamp-center">
            <span className="arr">↗</span>
          </span>
        </button>
      </div>

      {/* Exact Screenshot-Matched Cursor-Following "About Me ↗" Speech Pill */}
      <div
        ref={cursorPillRef}
        className={`about-cursor-pill ${avatarHover ? 'show' : ''}`}
        aria-hidden="true"
      >
        <span className="acp-inner">
          <span className="acp-text">{hoverLabel}</span>
          <span className="acp-ico">↗</span>
        </span>
      </div>
    </section>
  );
};
