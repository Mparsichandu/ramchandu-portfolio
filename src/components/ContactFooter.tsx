'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAppTransition } from '@/context/TransitionContext';
import { PROFILE } from '@/data/portfolio';
import { GlyphText, RevealHeading } from './GlyphText';

const HI_LINES = ['Hi there! ✦', "Let's design! ✦", 'Open to talk! ✦'];

export const ContactFooter: React.FC = () => {
  const [hiIdx, setHiIdx] = useState(0);
  const [hiKey, setHiKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [mailIn, setMailIn] = useState(false);
  const mailRef = useRef<HTMLDivElement | null>(null);
  const { scrollTo } = useAppTransition();

  useEffect(() => {
    const el = mailRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setMailIn(true);
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <footer id="inquire" className="inq x">
      <div className="wrap">
        <div className="inq-top">
          <div>
            <div className="sec-eyebrow">
              <span className="live-dot" />
              <span>05 · Contact</span>
            </div>

            <RevealHeading id="inquire-h">
              <GlyphText text="Let's talk" />
            </RevealHeading>

            <div
              ref={mailRef}
              id="email"
              className={`big-mail-wrap ${mailIn ? 'in' : ''}`}
            >
              <a href={`mailto:${PROFILE.email}`} className="big-mail">
                {PROFILE.emailUser}
                <span className="at">@</span>
                {PROFILE.emailDomain}
                <span className="tld">{PROFILE.emailTld}</span>
              </a>
              <svg className="bm-u" viewBox="0 0 640 20" preserveAspectRatio="none" aria-hidden="true">
                <path pathLength={1} d="M 4 14 Q 180 2, 340 12 T 636 8" />
              </svg>
            </div>

            <div className="open-row">
              <span className="lbl">I&apos;m open to</span>
              {PROFILE.availability.map((item) => (
                <span key={item} className="pill pill-line">
                  {item}
                </span>
              ))}
            </div>

            <div className="acts">
              <button type="button" className="pill pill-lg pill-signal" onClick={handleCopyEmail}>
                {copied ? 'Email copied ✓' : 'Copy email'}
              </button>
              <Link href="/inquire" data-burst="true" className="pill pill-lg pill-line">
                <span>Send project details</span>
                <span className="pill-arrow slide-r">→</span>
              </Link>
            </div>

            <div className="phone-note">
              <span>Phone:</span>
              <a href={PROFILE.phoneHref}>{PROFILE.phone}</a>
              <span>·</span>
              <span>Languages: {PROFILE.languages.join(' · ')}</span>
            </div>

            <div className="socials">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="soc-lg"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                in
              </a>
              <a
                href={PROFILE.framerPortfolio}
                target="_blank"
                rel="noreferrer"
                className="soc-lg"
                aria-label="Framer Portfolio"
                title="Framer Portfolio"
              >
                Fr
              </a>
              <a
                href={`mailto:${PROFILE.email}`}
                className="soc-lg"
                aria-label="Email Ram Chandu"
                title="Email"
              >
                @
              </a>
              <a
                href={PROFILE.phoneHref}
                className="soc-lg"
                aria-label="Call Ram Chandu"
                title="Phone"
              >
                ☎
              </a>
            </div>
          </div>

          <div className="inq-figure">
            <button
              type="button"
              className="inq-char-btn"
              aria-label="Say hi to Ram Chandu"
              onClick={() => {
                setHiIdx((i) => (i + 1) % HI_LINES.length);
                setHiKey((k) => k + 1);
              }}
            >
              <span key={hiKey} className="inq-hi inq-hi-pop">
                {HI_LINES[hiIdx]}
              </span>
              <img
                src="/images/hero-designer.jpg"
                alt="3D avatar of Ram Chandu waving hello"
                className="inq-char-img"
              />
            </button>
          </div>
        </div>

        <div className="foot-bar">
          <span>© 2026 RAMCHANDU.DESIGN</span>
          <span>{PROFILE.locationShort}</span>
          <button type="button" onClick={() => scrollTo(0)}>
            Back to top ↑
          </button>
        </div>
      </div>

      {copied && <div className="toast">Copied {PROFILE.email}</div>}
    </footer>
  );
};
