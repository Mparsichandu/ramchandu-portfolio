'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Glyph } from './Glyphs';

gsap.registerPlugin(ScrollTrigger);

interface TokenItem {
  id: string;
  text?: string;
  icon?: 'burst' | 'spark' | 'pinwheel';
}

const TOKENS: TokenItem[] = [
  { id: 'i', text: 'I' },
  { id: 'research', text: 'RESEARCH' },
  { id: 'burst', icon: 'burst' },
  { id: 'what', text: 'WHAT' },
  { id: 'users', text: 'USERS' },
  { id: 'need', text: 'NEED,' },
  { id: 'fix', text: 'FIX' },
  { id: 'what2', text: 'WHAT' },
  { id: 'slows', text: 'SLOWS' },
  { id: 'flows', text: 'FLOWS' },
  { id: 'down', text: 'DOWN,' },
  { id: 'spark', icon: 'spark' },
  { id: 'and', text: 'AND' },
  { id: 'design', text: 'DESIGN' },
  { id: 'pinwheel', icon: 'pinwheel' },
  { id: 'what3', text: 'WHAT' },
  { id: 'feels', text: 'FEELS' },
  { id: 'clear', text: 'CLEAR.' },
];

const VOX_GROUPS = [
  { id: 'g0', items: [{ label: 'FIGMA', x: '12%', y: '78%', r: -10 }, { label: '✦ UCD', x: '82%', y: '18%', r: 8 }] },
  { id: 'g1', items: [{ label: '↗ IA', x: '78%', y: '80%', r: 6 }, { label: 'FLOWS', x: '14%', y: '18%', r: -9 }] },
  { id: 'g2', items: [{ label: '7 → 3 TAPS', x: '16%', y: '80%', r: -6 }, { label: 'DEV MODE', x: '78%', y: '19%', r: 10 }] },
  { id: 'g3', items: [{ label: 'TOKENS', x: '80%', y: '80%', r: -7 }, { label: 'PROTOTYPE', x: '15%', y: '18%', r: 9 }] },
];

/**
 * 1:1 recreation of the reference site's signature `#statement` pinned choreography:
 * - Starts `data-theme="ink"` with `I RESEARCH` zoomed BIG & centered, unfocused words dimmed to 16%
 * - Character-level `yPercent: 115 -> 0` clip reveals
 * - Sequential zoom/focus -> un-zoom, slide-from-left/right
 * - Exploding full-screen `.k-fx` radial theme wipes: `ink` -> `lime` -> `ink` -> `lime`
 * - Floating corner voxel pills drifting up (`yPercent: -30`) & shrinking out between groups
 * - Final expanding `#10110f` `.k-iris` center circle transitioning directly into `#about`
 */
export const KineticStatement: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const fxLimeRef = useRef<HTMLDivElement | null>(null);
  const fxInkRef = useRef<HTMLDivElement | null>(null);
  const irisRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const fxLime = fxLimeRef.current;
    const fxInk = fxInkRef.current;
    const iris = irisRef.current;
    if (!section || !heading || !fxLime || !fxInk || !iris) return;

    const ctx = gsap.context(() => {
      const wordEl = (id: string) =>
        heading.querySelector<HTMLElement>(`[data-w="${id}"]`);
      const charsOf = (ids: string[]) =>
        ids.flatMap((id) => {
          const el = wordEl(id);
          return el ? Array.from(el.querySelectorAll<HTMLElement>('.c')) : [];
        });
      const elsOf = (ids: string[]) =>
        ids.map((id) => wordEl(id)).filter((el): el is HTMLElement => Boolean(el));
      const allWords = Array.from(heading.querySelectorAll<HTMLElement>('.w'));

      const voxEls = (gId: string) =>
        Array.from(section.querySelectorAll<HTMLElement>(`[data-vg="${gId}"]`));

      const setTheme = (t: 'ink' | 'lime') => {
        section.setAttribute('data-theme', t);
      };

      const computeFocusTransform = (ids: string[]) => {
        const els = elsOf(ids);
        if (!els.length) return { x: 0, y: 0, scale: 1 };
        const rectS = section.getBoundingClientRect();
        const saved = heading.style.transform;
        heading.style.transform = 'none';
        let minL = Infinity;
        let minT = Infinity;
        let maxR = -Infinity;
        let maxB = -Infinity;
        els.forEach((el) => {
          const r = el.getBoundingClientRect();
          minL = Math.min(minL, r.left);
          minT = Math.min(minT, r.top);
          maxR = Math.max(maxR, r.right);
          maxB = Math.max(maxB, r.bottom);
        });
        heading.style.transform = saved;

        const bboxW = Math.max(40, maxR - minL);
        const bboxH = Math.max(40, maxB - minT);
        const isMobile = window.innerWidth <= 760;
        const maxScale = isMobile ? 2.1 : 2.65;
        const scale = Math.min(maxScale, (0.8 * rectS.width) / bboxW, (0.38 * rectS.height) / bboxH);
        const cx = (minL + maxR) / 2;
        const cy = (minT + maxB) / 2;
        const targetX = rectS.left + rectS.width / 2;
        const targetY = rectS.top + rectS.height / 2;
        return {
          x: (targetX - cx) * scale,
          y: (targetY - cy) * scale,
          scale,
        };
      };

      // Smooth pure opacity + lift reveal (zero sliced glyph corners on any frame!)
      const allChars = allWords
        .filter((w) => !w.classList.contains('ac-sh'))
        .flatMap((w) => Array.from(w.querySelectorAll('.c')));
      gsap.set(allChars, {
        yPercent: 34,
        opacity: 0,
      });
      gsap.set(heading.querySelectorAll('.ac-sh'), { scale: 0, rotation: -35, opacity: 0 });
      gsap.set(section.querySelectorAll('.kt-vox-item'), { scale: 0, opacity: 0 });
      gsap.set([fxLime, fxInk, iris], { scale: 0, autoAlpha: 0 });

      // Pre-pin initial focus on "I RESEARCH"
      const initialFocus = computeFocusTransform(['i', 'research']);
      gsap.set(heading, { x: initialFocus.x, y: initialFocus.y, scale: initialFocus.scale });
      elsOf(['i', 'research']).forEach((el) => el.setAttribute('data-cur', '1'));

      // Pre-pin entrance timeline as #statement enters view
      const preTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 65%',
          toggleActions: 'play none none reverse',
        },
      });
      preTl.to(charsOf(['i', 'research']), {
        yPercent: 0,
        opacity: 1,
        duration: 0.65,
        stagger: 0.04,
        ease: 'power3.out',
      });
      preTl.to(
        voxEls('g0'),
        {
          scale: 1,
          opacity: 1,
          duration: 0.55,
          stagger: 0.1,
          ease: 'back.out(1.8)',
        },
        '-=0.3'
      );

      // Main Pinned Scrub Choreography
      const pinDistance = window.innerHeight * (window.innerWidth <= 760 ? 4.2 : 4.8);
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: `+=${pinDistance}`,
          pin: true,
          scrub: 1,
          toggleClass: { targets: document.documentElement, className: 'kt-pinned' },
        },
      });

      const resetCur = () => {
        allWords.forEach((w) => w.setAttribute('data-cur', '0'));
      };
      const setCur = (ids: string[]) => {
        resetCur();
        elsOf(ids).forEach((w) => w.setAttribute('data-cur', '1'));
      };

      const maxDiag = 1;

      // 1. Un-zoom "I RESEARCH" -> full sentence overview
      tl.add(() => {
        section.setAttribute('data-focus', 'off');
        resetCur();
      }, 0.25);
      tl.to(heading, { x: 0, y: 0, scale: 1, duration: 0.85, ease: 'power3.inOut' }, 0.25);

      // Ensure only ONE floating pill group is ever visible at a time
      const hideOtherVox = (keep?: string) => {
        VOX_GROUPS.forEach((g) => {
          if (g.id !== keep) {
            gsap.set(voxEls(g.id), { opacity: 0, scale: 0 });
          }
        });
      };

      // 2. Burst icon pop + radial lime explosion -> theme flip to LIME
      const burstEl = wordEl('burst');
      if (burstEl) {
        tl.to(burstEl, { scale: 1, opacity: 1, rotation: 90, duration: 0.55, ease: 'back.out(1.7)' }, 0.7);
      }
      tl.to(voxEls('g0'), { yPercent: -24, scale: 0, opacity: 0, duration: 0.4, ease: 'power2.in' }, 1.15);
      tl.set(fxLime, { autoAlpha: 1, scale: 0 }, 1.25);
      tl.to(fxLime, { scale: maxDiag, rotation: 140, duration: 0.8, ease: 'power2.inOut' }, 1.25);
      tl.add(() => {
        setTheme('lime');
        hideOtherVox('g1');
      }, 1.98);
      tl.set(fxLime, { autoAlpha: 0, scale: 0 }, 2.08);

      // 3. Reveal "WHAT USERS NEED," + voxel group g1
      tl.add(() => {
        section.setAttribute('data-focus', 'on');
        setCur(['what', 'users', 'need']);
        hideOtherVox('g1');
      }, 2.12);
      tl.to(charsOf(['what', 'users', 'need']), { yPercent: 0, opacity: 1, duration: 0.65, stagger: 0.03, ease: 'power3.out' }, 2.12);
      tl.to(voxEls('g1'), { scale: 1, opacity: 1, duration: 0.55, stagger: 0.1, ease: 'back.out(1.7)' }, 2.18);

      // 4. Focus "FIX" + g2 swap
      tl.add(() => {
        setCur(['fix']);
        hideOtherVox('g2');
      }, 3.15);
      tl.to(charsOf(['fix']), { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.04, ease: 'power3.out' }, 3.15);
      tl.to(voxEls('g1'), { yPercent: -24, scale: 0, opacity: 0, duration: 0.35, ease: 'power2.in' }, 3.0);
      tl.to(voxEls('g2'), { scale: 1, opacity: 1, duration: 0.55, stagger: 0.1, ease: 'back.out(1.7)' }, 3.35);

      // 5. Slide "WHAT SLOWS" from left + "FLOWS DOWN," from right (no sliced glyph slivers!)
      tl.add(() => setCur(['what2', 'slows']), 4.05);
      tl.fromTo(
        elsOf(['what2', 'slows']),
        { x: -window.innerWidth * 0.28 },
        { x: 0, duration: 0.85, stagger: 0.08, ease: 'power3.out' },
        4.05
      );
      tl.to(charsOf(['what2', 'slows']), { yPercent: 0, opacity: 1, duration: 0.6, stagger: 0.025, ease: 'power3.out' }, 4.1);

      tl.add(() => setCur(['flows', 'down']), 5.0);
      tl.fromTo(
        elsOf(['flows', 'down']),
        { x: window.innerWidth * 0.28 },
        { x: 0, duration: 0.85, stagger: 0.08, ease: 'power3.out' },
        5.0
      );
      tl.to(charsOf(['flows', 'down']), { yPercent: 0, opacity: 1, duration: 0.6, stagger: 0.025, ease: 'power3.out' }, 5.05);

      // 6. Spark icon pop + radial INK explosion -> theme flip back to INK
      const sparkEl = wordEl('spark');
      if (sparkEl) {
        tl.to(sparkEl, { scale: 1, opacity: 1, rotation: 0, duration: 0.55, ease: 'back.out(1.8)' }, 5.85);
      }
      tl.to(voxEls('g2'), { yPercent: -30, scale: 0, opacity: 0, duration: 0.4, ease: 'power2.in' }, 6.0);
      tl.set(fxInk, { autoAlpha: 1, scale: 0 }, 6.15);
      tl.to(fxInk, { scale: maxDiag, duration: 0.8, ease: 'power2.inOut' }, 6.15);
      tl.add(() => setTheme('ink'), 6.88);
      tl.set(fxInk, { autoAlpha: 0, scale: 0 }, 6.96);

      // 7. Reveal "AND DESIGN" + g3 voxels
      tl.add(() => setCur(['and', 'design']), 7.0);
      tl.to(charsOf(['and', 'design']), { yPercent: 0, opacity: 1, duration: 0.6, stagger: 0.03, ease: 'power3.out' }, 7.0);
      tl.to(voxEls('g3'), { scale: 1, opacity: 1, duration: 0.55, stagger: 0.1, ease: 'back.out(1.8)' }, 7.05);

      // 8. Pinwheel icon pop + radial LIME explosion -> theme flip to LIME
      const pwEl = wordEl('pinwheel');
      if (pwEl) {
        tl.to(pwEl, { scale: 1, opacity: 1, rotation: 180, duration: 0.55, ease: 'back.out(1.7)' }, 7.85);
      }
      tl.set(fxLime, { autoAlpha: 1, scale: 0 }, 8.1);
      tl.to(fxLime, { scale: maxDiag, rotation: 180, duration: 0.8, ease: 'power2.inOut' }, 8.1);
      tl.add(() => setTheme('lime'), 8.83);
      tl.set(fxLime, { autoAlpha: 0, scale: 0 }, 8.92);

      // 9. Slide "WHAT FEELS" + Focus "CLEAR." -> hold all lit
      tl.add(() => setCur(['what3', 'feels', 'clear']), 8.95);
      tl.fromTo(
        elsOf(['what3', 'feels']),
        { x: -window.innerWidth * 0.25 },
        { x: 0, duration: 0.75, stagger: 0.08, ease: 'power3.out' },
        8.95
      );
      tl.to(charsOf(['what3', 'feels', 'clear']), { yPercent: 0, opacity: 1, duration: 0.6, stagger: 0.025, ease: 'power3.out' }, 9.0);
      tl.add(() => {
        section.setAttribute('data-focus', 'off');
        resetCur();
      }, 9.9);
      tl.to(voxEls('g3'), { yPercent: -35, scale: 0, opacity: 0, duration: 0.45, ease: 'power2.in' }, 10.2);

      // 10. Center `.k-iris` circle expansion directly into `#about` (#10110f)
      // Gently fade heading out as iris fills so no low-contrast dark-on-dark flash occurs
      tl.to(heading, { opacity: 0, duration: 0.35, ease: 'power2.out' }, 10.6);
      tl.set(iris, { autoAlpha: 1, scale: 0 }, 10.65);
      tl.to(iris, { scale: 1, duration: 0.72, ease: 'power2.inOut' }, 10.65);
      tl.add(() => setTheme('ink'), 11.37);
      tl.set(heading, { opacity: 1 }, 11.42);
      tl.to({}, { duration: 0.12 }, 11.37);

      // Handle scroll reverse smoothly above start
      ScrollTrigger.create({
        trigger: section,
        start: 'top bottom',
        onEnterBack: () => setTheme('lime'),
        onLeaveBack: () => setTheme('ink'),
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="statement"
      ref={sectionRef}
      className="kt x"
      data-theme="ink"
      data-focus="on"
      aria-label="Design philosophy statement"
    >
      {/* Floating voxel pills per choreography stage */}
      {VOX_GROUPS.map((g) =>
        g.items.map((item) => (
          <div
            key={item.label}
            className="kt-vox-item"
            data-vg={g.id}
            style={{
              left: item.x,
              top: item.y,
              ['--vr' as string]: `${item.r}deg`,
            }}
          >
            {item.label}
          </div>
        ))
      )}

      {/* Radial explosion discs for ink <-> lime flips */}
      <div ref={fxLimeRef} className="k-fx k-fx-lime" aria-hidden="true" />
      <div ref={fxInkRef} className="k-fx k-fx-ink" aria-hidden="true" />

      <div className="kt-stage">
        <h2 ref={headingRef} className="qx">
          {TOKENS.map((tok) =>
            tok.icon ? (
              <span key={tok.id} className="w ac-sh" data-w={tok.id} aria-hidden="true">
                <Glyph name={tok.icon} className="kt-glyph" />
              </span>
            ) : (
              <span key={tok.id} className="w" data-w={tok.id}>
                {tok.text!.split('').map((ch, idx) => (
                  <span key={idx} className="c">
                    {ch}
                  </span>
                ))}
              </span>
            )
          )}
        </h2>
      </div>

      <div className="kt-meta">
        <span>Scroll to read</span>
        <span>↓</span>
      </div>

      {/* Final center-origin iris wipe directly into `#about` (#10110f) */}
      <div ref={irisRef} className="k-iris" aria-hidden="true" />
    </section>
  );
};
