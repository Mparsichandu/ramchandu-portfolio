'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const INLINE_GLYPHS = [
  '<svg class="gl gs-spin" viewBox="0 0 40 40" fill="currentColor"><path d="M20 2l3.8 11.4L34.5 7l-6.4 10.7L39 20l-10.9 2.3L34.5 33l-10.7-6.4L20 38l-3.8-11.4L5.5 33l6.4-10.7L1 20l10.9-2.3L5.5 7l10.7 6.4z"/></svg>',
  '<svg class="gl gs-spin" viewBox="0 0 40 40" fill="currentColor"><circle cx="13" cy="13" r="8"/><circle cx="27" cy="13" r="8"/><circle cx="13" cy="27" r="8"/><circle cx="27" cy="27" r="8"/><circle cx="20" cy="20" r="5"/></svg>',
  '<svg class="gl gs-spin" viewBox="0 0 40 40" fill="currentColor"><path d="M20 4c6 0 10 4 10 10H20V4zm16 16c0 6-4 10-10 10V20h10zM20 36c-6 0-10-4-10-10h10v10zM4 20c0-6 4-10 10-10v10H4z"/></svg>',
  '<svg class="gl" viewBox="0 0 40 40" fill="currentColor"><path d="M20 2c1.2 10 8 16.8 18 18-10 1.2-16.8 8-18 18-1.2-10-8-16.8-18-18 10-1.2 16.8-8 18-18z"/></svg>',
  '<svg class="gl" viewBox="0 0 40 40" fill="currentColor"><rect x="4" y="4" width="32" height="32" rx="8" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="20" cy="20" r="7"/></svg>',
];

interface GlyphTextProps {
  text: string;
}

/**
 * 1:1 recreation of the reference site's live random letter -> spinning SVG glyph swap:
 * Every 700ms while visible, swaps a random letter with a lime geometric SVG symbol
 * popping in with `gsIn` spring (`rotate: -60deg; scale: .2`), then reverts after 560ms.
 */
export const GlyphText: React.FC<GlyphTextProps> = ({ text }) => {
  const wrapRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    let isVisible = false;
    let timer = 0;

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.1 }
    );
    io.observe(el);

    const swapRandom = () => {
      if (!isVisible) return;
      const letters = Array.from(el.querySelectorAll<HTMLSpanElement>('.gt-l')).filter(
        (s) => !s.classList.contains('sw') && s.getBoundingClientRect().width > 12
      );
      if (!letters.length) return;
      const pick = letters[Math.floor(Math.random() * letters.length)];
      const svg = INLINE_GLYPHS[Math.floor(Math.random() * INLINE_GLYPHS.length)];
      const holder = document.createElement('span');
      holder.className = 'gs-g';
      holder.innerHTML = svg;
      pick.classList.add('sw');
      pick.appendChild(holder);

      window.setTimeout(() => {
        pick.classList.remove('sw');
        holder.remove();
      }, 560);
    };

    timer = window.setInterval(swapRandom, 700);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [text]);

  return (
    <span ref={wrapRef} className="gt-wrap" data-gs="true">
      {text.split('').map((ch, idx) =>
        ch === '\n' ? (
          <br key={idx} />
        ) : /[a-zA-Z0-9]/.test(ch) ? (
          <span key={idx} className="gt-l">
            {ch}
          </span>
        ) : (
          <React.Fragment key={idx}>{ch}</React.Fragment>
        )
      )}
    </span>
  );
};

interface RevealHeadingProps {
  children: React.ReactNode;
  id?: string;
  className?: string;
  underline?: boolean;
}

/**
 * Combines the reference site's outer scroll `Parallax` (`y: +22px -> -22px`)
 * with its masked heading `Reveal` (`clip-path: inset(0 0 100% 0) -> inset(0 0 -20% 0)`,
 * `1s cubic-bezier(0.22, 1, 0.36, 1)`).
 */
export const RevealHeading: React.FC<RevealHeadingProps> = ({
  children,
  id,
  className = '',
  underline = true,
}) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        outer,
        { y: 22 },
        {
          y: -22,
          ease: 'none',
          scrollTrigger: {
            trigger: outer,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        inner,
        { clipPath: 'inset(0% 0% 100% 0%)', y: 42 },
        {
          clipPath: 'inset(0% 0% -22% 0%)',
          y: 0,
          duration: 0.95,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: outer,
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, outer);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={outerRef} className="rh-outer">
      <h2 id={id} ref={innerRef} className={`${underline ? 'gs-ul-static' : ''} ${className}`}>
        {children}
      </h2>
    </div>
  );
};
