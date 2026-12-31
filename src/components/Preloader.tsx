'use client';

import React, { useEffect, useRef } from 'react';
import { PROFILE } from '../data/portfolio';

interface PreloaderProps {
  sceneBg: string;
  pre?: boolean;
  leaving: boolean;
  complete: boolean;
}

/**
 * Animated 3D Loading Scene matching the reference site's playful lime loader:
 * - Full-body 3D Ram Chandu on the left tossing a tennis ball
 * - Real 3D-shaded arcing tennis ball flying back and forth
 * - Adorable 3D dachshund puppy on the right turning, hopping, and chasing it
 * - Seamless electric lime floor tint (`#c9f943`..`#cef345`) + bottom progress bar
 */
export const Preloader: React.FC<PreloaderProps> = ({
  sceneBg,
  pre = false,
  leaving,
  complete,
}) => {
  const barRef = useRef<HTMLSpanElement | null>(null);
  const fRef = useRef(0.08);

  useEffect(() => {
    if (complete) {
      fRef.current = 1;
      if (barRef.current) {
        barRef.current.style.transform = 'scaleX(1)';
      }
      return;
    }

    fRef.current = 0.08;
    let raf = 0;
    const tick = () => {
      fRef.current = fRef.current + (0.9 - fRef.current) * 0.028;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${fRef.current.toFixed(4)})`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [complete, sceneBg]);

  return (
    <div
      className={`loader ${pre ? 'pre' : ''} ${leaving ? 'leave' : ''}`}
      style={{ background: sceneBg }}
      aria-hidden={leaving}
    >
      <div className="loader-media">
        <div className="loader-play-stage">
          {/* Left: 3D designer gently rocking & tossing */}
          <div className="loader-char-col">
            <img
              src="/images/loader-designer.png"
              alt={PROFILE.shortName}
              className="loader-designer-img"
            />
            <span className="loader-shadow ld-sh" aria-hidden="true" />
          </div>

          {/* Middle: Bouncing 3D tennis ball arc between hand & puppy */}
          <span className="loader-ball-wrap" aria-hidden="true">
            <span className="loader-ball" />
          </span>

          {/* Right: 3D dachshund puppy turning, hopping & wagging playfully */}
          <div className="loader-puppy-col">
            <div className="loader-puppy-turn">
              <img
                src="/images/loader-puppy.png"
                alt="Playful 3D dachshund puppy"
                className="loader-puppy-img"
              />
            </div>
            <span className="loader-shadow lp-sh" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="loader-foot">
        <span className="loader-mark">
          {PROFILE.brandPrefix}
          <i aria-hidden="true" />
          <b>{PROFILE.brandExt}</b>
        </span>
        <div className="loader-bar" aria-hidden="true">
          <span ref={barRef} style={{ transform: 'scaleX(0.08)' }} />
        </div>
      </div>
    </div>
  );
};
