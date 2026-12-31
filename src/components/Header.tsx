'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppTransition } from '@/context/TransitionContext';
import { PROFILE } from '@/data/portfolio';
import { Glyph } from './Glyphs';

interface Particle {
  id: number;
  tx: string;
  ty: string;
  bg: string;
}

export const Header: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [booping, setBooping] = useState(false);
  const [boopCount, setBoopCount] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [particles, setParticles] = useState<Particle[]>([]);
  const pathname = usePathname() || '/';
  const { navigateWithTransition, scrollTo } = useAppTransition();

  useEffect(() => {
    const onScroll = () => {
      const isScrolled = window.scrollY > 24;
      setScrolled(isScrolled);
      document.documentElement.classList.toggle('scrolled', isScrolled);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.documentElement.classList.remove('scrolled');
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen || avatarOpen ? 'hidden' : '';
    document.documentElement.classList.toggle('menu-open', menuOpen);
    return () => {
      document.body.style.overflow = '';
      document.documentElement.classList.remove('menu-open');
    };
  }, [menuOpen, avatarOpen]);

  const goSection = (hash: string) => {
    setMenuOpen(false);
    if (pathname !== '/') {
      navigateWithTransition('/');
      setTimeout(() => scrollTo(hash), 680);
    } else {
      scrollTo(hash);
    }
  };

  const handleBoop = () => {
    setBooping(false);
    requestAnimationFrame(() => setBooping(true));
    setBoopCount((c) => c + 1);
    const colors = ['#c7ff3e', '#b9a7ee', '#ffc83d', '#f2f0e8'];
    const burst: Particle[] = Array.from({ length: 10 }, (_, i) => {
      const ang = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.3;
      const dist = 110 + Math.random() * 65;
      return {
        id: Date.now() + i,
        tx: `${Math.cos(ang) * dist}px`,
        ty: `${Math.sin(ang) * dist}px`,
        bg: colors[i % colors.length],
      };
    });
    setParticles(burst);
    setTimeout(() => setParticles([]), 760);
  };

  return (
    <>
      <header className={`top ${scrolled ? 'scrolled' : ''}`}>
        <div className="top-inner">
          <div className="mark">
            <button
              type="button"
              id="face-open"
              className="face-btn"
              aria-label="Open Ram Chandu's interactive avatar"
              onClick={() => setAvatarOpen(true)}
            >
              <img
                src="/images/avatar-face.jpg"
                alt={PROFILE.shortName}
                style={{ objectPosition: 'center center' }}
              />
            </button>
            <Link href="/" className="mark-link">
              {PROFILE.brandPrefix}
              <span className="mark-dot">.</span>
              <span className="mark-ext">{PROFILE.brandExt}</span>
            </Link>
          </div>

          <div className="top-actions">
            <Link href="/inquire" data-burst="true" className="pill pill-signal pill-cta-pulse">
              Let&apos;s design it
            </Link>
            <button
              type="button"
              id="burger"
              className="burger"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Menu Drawer */}
      <nav id="menu" className={`menu ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="menu-grid">
          <ul className="menu-links">
            <li>
              <Link href="/work">
                <span className="menu-link-left">
                  <span className="n">01</span>
                  <span className="lbl">Work</span>
                  <Glyph name="clover" className="gl" />
                </span>
                <span className="arr">↗</span>
              </Link>
            </li>
            <li>
              <button type="button" onClick={() => goSection('#capabilities')}>
                <span className="menu-link-left">
                  <span className="n">02</span>
                  <span className="lbl">Capabilities</span>
                  <Glyph name="starburst" className="gl" />
                </span>
                <span className="arr">↗</span>
              </button>
            </li>
            <li>
              <button type="button" onClick={() => goSection('#about')}>
                <span className="menu-link-left">
                  <span className="n">03</span>
                  <span className="lbl">About</span>
                  <Glyph name="sqcirc" className="gl" />
                </span>
                <span className="arr">↗</span>
              </button>
            </li>
            <li>
              <button type="button" onClick={() => goSection('#journey')}>
                <span className="menu-link-left">
                  <span className="n">04</span>
                  <span className="lbl">Journey</span>
                  <Glyph name="pinwheel" className="gl" />
                </span>
                <span className="arr">↗</span>
              </button>
            </li>
            <li>
              <Link href="/inquire" data-burst="true">
                <span className="menu-link-left">
                  <span className="n">05</span>
                  <span className="lbl">Inquire</span>
                  <Glyph name="flower" className="gl" />
                </span>
                <span className="arr">↗</span>
              </Link>
            </li>
          </ul>

          <div className="menu-visual">
            <div className="menu-portrait-frame">
              <img src="/images/hero-designer.jpg" alt={PROFILE.fullName} />
            </div>
          </div>
        </div>

        <div className="menu-foot">
          <span className="menu-status">
            <span className="live-dot" />
            Open for UI/UX roles &amp; internships · {PROFILE.locationShort}
          </span>
          <div className="menu-socials">
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
              LinkedIn ↗
            </a>
            <a href={PROFILE.framerPortfolio} target="_blank" rel="noreferrer">
              Framer Portfolio ↗
            </a>
            <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
          </div>
        </div>
      </nav>

      {/* Interactive Boop Avatar Modal */}
      {avatarOpen && (
        <div
          className="avatar-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Ram Chandu's avatar"
          onClick={() => setAvatarOpen(false)}
          onMouseMove={(e) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 16;
            const y = (e.clientY / window.innerHeight - 0.5) * 16;
            setTilt({ x, y });
          }}
        >
          <div
            className={`avatar-stage ${booping ? 'booping' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              handleBoop();
            }}
          >
            <div
              className="avatar-stage-img"
              style={{
                transform: `translate(${tilt.x}px, ${tilt.y}px)`,
              }}
            >
              <img
                src="/images/avatar-face.jpg"
                alt={PROFILE.fullName}
                style={{ objectPosition: 'center center' }}
              />
            </div>
            {particles.map((p) => (
              <span
                key={p.id}
                className="boop-particle"
                style={
                  {
                    background: p.bg,
                    '--tx': p.tx,
                    '--ty': p.ty,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <div className="avatar-caption" onClick={(e) => e.stopPropagation()}>
            <h3>{boopCount === 0 ? "Hey, I'm Ram Chandu!" : `Booped ${boopCount}×!`}</h3>
            <p>Move around, then click my face to boop</p>
          </div>

          <button
            type="button"
            className="pill pill-line"
            onClick={() => setAvatarOpen(false)}
          >
            Close ✕
          </button>
        </div>
      )}
    </>
  );
};
