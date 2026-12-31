'use client';

import { useEffect } from 'react';

/**
 * Guarantees every `[data-reveal]` element reveals reliably as soon as it approaches
 * or enters the viewport (works seamlessly with Lenis smooth scroll, fast jumps,
 * and mobile viewports — never leaves any heading or section stuck invisible).
 */
export function useRevealObserver(depKey: string) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (!els.length) return;

    const revealVisible = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      els.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh + 90 && rect.bottom >= -120) {
          el.classList.add('in-view');
        }
      });
    };

    // Reveal immediately on mount / route change for anything in or near view
    revealVisible();
    const rafId = requestAnimationFrame(revealVisible);

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 60) {
            entry.target.classList.add('in-view');
          }
        });
      },
      { threshold: 0, rootMargin: '80px 0px 80px 0px' }
    );

    els.forEach((el) => io.observe(el));
    window.addEventListener('scroll', revealVisible, { passive: true });
    window.addEventListener('resize', revealVisible, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('scroll', revealVisible);
      window.removeEventListener('resize', revealVisible);
    };
  }, [depKey]);
}
