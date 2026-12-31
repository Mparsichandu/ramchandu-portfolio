'use client';

import React, { useEffect, useState } from 'react';
import { MARKS_ITEMS, PROFILE } from '../data/portfolio';
import { Glyph } from './Glyphs';
import { GlyphText, RevealHeading } from './GlyphText';

export const AboutStats: React.FC = () => {
  const [slotOffset, setSlotOffset] = useState(0);
  const [slotPhase, setSlotPhase] = useState<'in' | 'out'>('in');

  useEffect(() => {
    const id = setInterval(() => {
      setSlotPhase('out');
      window.setTimeout(() => {
        setSlotOffset((o) => (o + 1) % MARKS_ITEMS.length);
        setSlotPhase('in');
      }, 260);
    }, 2400);
    return () => clearInterval(id);
  }, []);

  const visibleMarks = Array.from({ length: 5 }, (_, i) => {
    const idx = (slotOffset + i) % MARKS_ITEMS.length;
    return { label: MARKS_ITEMS[idx], key: `${idx}-${i}` };
  });

  return (
    <>
      {/* 5. About Section */}
      <section id="about" className="sec x">
        <div className="wrap">
          <div className="sec-eyebrow">
            <span className="live-dot" />
            <span>01 · About Me</span>
          </div>
          <div className="sec-head">
            <RevealHeading id="about-h">
              <GlyphText text={'Research first,\nthen pixels'} />
            </RevealHeading>
          </div>

          <div className="story">
            <p className="reveal-up" data-reveal>
              <Glyph name="spark" className="emo-g spin-slow" />
              I&apos;m <strong>{PROFILE.shortName}</strong>!{' '}
              <Glyph name="clover" className="emo-g spin-med" /> I&apos;m a Computer Science
              graduate (2026) from Dhanalakshmi Srinivasan University, Trichy{' '}
              <Glyph name="pinwheel" className="emo-g spin-slow" /> who fell in love with making
              complex workflows feel calm, clear, and accessible on web and mobile.{' '}
              <Glyph name="globe" className="emo-g spin-slow" />
            </p>
            <p className="reveal-up" data-reveal>
              <Glyph name="burst" className="emo-g spin-med" />
              During my internship as a UI/UX Design Intern at{' '}
              <strong>Zaalima Development</strong>, I designed responsive screens, ran heuristic
              evaluations, built interactive Figma prototypes, and partnered directly with
              developers on front-end slicing <Glyph name="tri" className="emo-g" />.
            </p>
            <p className="reveal-up" data-reveal>
              Right now I focus on user research, scalable Figma design systems{' '}
              <Glyph name="orbit" className="emo-g spin-slow" />, and developer-ready Dev Mode
              handoffs backed by HTML5, CSS3, JavaScript, and React.js fundamentals.{' '}
              <Glyph name="rays" className="emo-g spin-med" />
            </p>
            <p className="story-close reveal-up" data-reveal>
              Have a product worth making clearer? Let&apos;s design it together!
            </p>

            <div className="story-meta reveal-up" data-reveal>
              <span className="pill pill-line">B.Tech CSE · CGPA {PROFILE.education.cgpa}</span>
              <span className="pill pill-line">Zaalima Dev Intern</span>
              <span className="pill pill-line">English · Telugu · Tamil</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Stats & Rotating Wordmark Strip */}
      <section className="sec state x" aria-label="Highlights and metrics">
        <div className="wrap">
          <div className="state-badge" aria-hidden="true">
            <Glyph name="spark" className="gl spin-slow" />
          </div>

          <div className="state-grid">
            <RevealHeading id="state-h" underline={false}>
              <span className="st-line">
                5 Figma <Glyph name="ddd" className="emo-g" />
              </span>
              <span className="st-line">
                Projects. <Glyph name="dots" className="emo-g" />
              </span>
              <span className="st-line">
                7 → 3 Taps. <Glyph name="spark" className="emo-g spin-slow" />
              </span>
            </RevealHeading>

            <p className="aside reveal-up" data-reveal>
              Across mobile redesigns, SaaS onboarding, design systems, and responsive wireframes.
              Built <strong>8+ reusable Figma components</strong> with states, variants, and Dev
              Mode specs — cutting checkout friction from <strong>7 taps to 3</strong> in usability
              studies.
            </p>
          </div>
        </div>
      </section>

      <section className="marks x" aria-label="Tools, projects, and credentials marquee">
        <div className="wrap">
          <div className="marks-slots" id="slots">
            {visibleMarks.map((item) => (
              <div className="mark-slot" key={item.key}>
                <span className={`mark-slot-text wm ${slotPhase === 'out' ? 'wm-out' : 'wm-in'}`}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
