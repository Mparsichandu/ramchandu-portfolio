'use client';

import React, { useEffect, useRef, useState } from 'react';

const WAVE_TEXT =
  'UI/UX DESIGN ✳ DESIGN SYSTEMS ✳ FIGMA PROTOTYPING ✳ USER RESEARCH ✳ WIREFRAMING & FLOWS ✳ DEV MODE HANDOFF ✳ ACCESSIBLE UI ✳ ';

/**
 * 1:1 recreation of the reference site's dynamic sine Wave Marquee:
 * - Recalculates smooth sine path on resize (`period = max(420, w/2.2)`, `amp = 0.75*f`)
 * - Advances `textPath` forward each frame + scroll-velocity acceleration boost
 * - Pauses cleanly when scrolled offscreen via `IntersectionObserver`
 */
export const WaveMarquee: React.FC = () => {
  const secRef = useRef<HTMLElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const tpRef = useRef<SVGTextPathElement | null>(null);
  const [geom, setGeom] = useState({
    width: 1440,
    height: 237,
    fontSize: 56,
    path: 'M -200 132 C 80 28, 320 228, 600 120 C 880 14, 1140 226, 1460 116 C 1740 18, 1980 224, 2260 118',
  });

  useEffect(() => {
    const build = () => {
      const w = window.innerWidth;
      const period = Math.max(420, w / 2.2);
      const f = Math.max(28, Math.min(76, 0.048 * w));
      const amp = 0.75 * f;
      const h = Math.round(2 * f + 2 * amp);
      const baseline = h / 2 + 0.32 * f;

      const pts: string[] = [];
      for (let x = -period; x <= w + period * 1.4; x += 12) {
        const y = baseline + Math.sin((x / period) * Math.PI * 2) * amp;
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }

      setGeom({ width: w, height: h, fontSize: f * 0.56, path: pts.join(' ') });
    };
    build();
    window.addEventListener('resize', build, { passive: true });
    return () => window.removeEventListener('resize', build);
  }, []);

  useEffect(() => {
    const sec = secRef.current;
    const tp = tpRef.current;
    if (!sec || !tp) return;

    let visible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    io.observe(sec);

    let raf = 0;
    let lastT = performance.now();
    let lastScrollY = window.scrollY;
    let boost = 0;
    let p = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;

      const sy = window.scrollY;
      const v = Math.abs(sy - lastScrollY) / Math.max(0.008, dt) / 1000;
      lastScrollY = sy;

      boost += (Math.min(14, 9 * v) - boost) * 0.12;

      if (visible && tp) {
        const len = tp.getComputedTextLength() || 2400;
        const unit = len / 3;
        p = (p + 1.4 * geom.fontSize * dt * (1 + boost)) % unit;
        tp.setAttribute('startOffset', `${-p}px`);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [geom.fontSize]);

  return (
    <section ref={secRef} className="wave x" aria-label="Core design disciplines marquee">
      <svg
        ref={svgRef}
        id="wave"
        viewBox={`0 0 ${geom.width} ${geom.height}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ width: '100%', height: 'auto', minHeight: Math.max(120, geom.height * 0.85) }}
      >
        <defs>
          <path id="wave-path" d={geom.path} />
        </defs>
        <use href="#wave-path" className="wave-guide" />
        <text className="wave-text" style={{ fontSize: `${geom.fontSize}px` }}>
          <textPath ref={tpRef} href="#wave-path" startOffset="0px">
            {WAVE_TEXT}
            {WAVE_TEXT}
            {WAVE_TEXT}
          </textPath>
        </text>
      </svg>
    </section>
  );
};
