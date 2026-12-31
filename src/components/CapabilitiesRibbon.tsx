'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Code2,
  Compass,
  GitBranch,
  Layers,
  MousePointerClick,
  Palette,
} from 'lucide-react';
import { CAPABILITIES, SKILLS_RIBBON } from '../data/portfolio';
import { CapabilityArt } from './CapabilityArt';
import { GlyphText, RevealHeading } from './GlyphText';

const CapIcon: React.FC<{ id: string; size?: number; className?: string }> = ({
  id,
  size = 24,
  className = 'gl',
}) => {
  switch (id) {
    case 'research':
      return <Compass size={size} strokeWidth={2} className={className} aria-hidden="true" />;
    case 'wireframes':
      return <GitBranch size={size} strokeWidth={2} className={className} aria-hidden="true" />;
    case 'ui-design':
      return <Palette size={size} strokeWidth={2} className={className} aria-hidden="true" />;
    case 'design-systems':
      return <Layers size={size} strokeWidth={2} className={className} aria-hidden="true" />;
    case 'prototyping':
      return (
        <MousePointerClick size={size} strokeWidth={2} className={className} aria-hidden="true" />
      );
    case 'handoff':
    default:
      return <Code2 size={size} strokeWidth={2} className={className} aria-hidden="true" />;
  }
};

gsap.registerPlugin(ScrollTrigger);

export const CapabilitiesRibbon: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [activeSkillIdx, setActiveSkillIdx] = useState(0);
  const tilesRef = useRef<HTMLDivElement | null>(null);
  const cardWrapRef = useRef<HTMLDivElement | null>(null);

  const current = CAPABILITIES[activeIdx];

  const handleSelectCap = (idx: number) => {
    setActiveIdx(idx);
    setActiveSkillIdx(0);
  };

  // 1:1 spring-overshoot staggered tile entrance + cream card rise
  useEffect(() => {
    const tilesEl = tilesRef.current;
    const cardEl = cardWrapRef.current;
    if (!tilesEl || !cardEl) return;

    const ctx = gsap.context(() => {
      gsap.from(tilesEl.querySelectorAll('.cap-tile'), {
        opacity: 0,
        scale: 0.82,
        y: 26,
        duration: 0.65,
        stagger: 0.09,
        ease: 'back.out(1.7)',
        scrollTrigger: {
          trigger: tilesEl,
          start: 'top 84%',
          once: true,
        },
      });

      gsap.from(cardEl, {
        opacity: 0,
        y: 40,
        duration: 0.85,
        delay: 0.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: tilesEl,
          start: 'top 84%',
          once: true,
        },
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* 7. Capabilities Section */}
      <section id="capabilities" className="capabilities x">
        <div className="wrap">
          <div className="sec-eyebrow">
            <span className="live-dot" />
            <span>02 · Capabilities</span>
          </div>
          <RevealHeading className="cap-title">
            <GlyphText text="What I design" />
          </RevealHeading>

          {/* Desktop 2x3 Interactive Grid + Right Cream Card */}
          <div className="capx">
            <div ref={tilesRef} className="cap-tiles" role="tablist" aria-label="Design capabilities">
              {CAPABILITIES.map((cap, i) => {
                const isActive = i === activeIdx;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    role="tab"
                    className="cap-tile"
                    aria-selected={isActive}
                    aria-expanded={isActive}
                    onClick={() => handleSelectCap(i)}
                    onMouseEnter={() => handleSelectCap(i)}
                  >
                    <span className="cap-tile-idx">{cap.index}</span>
                    <span className="cap-tile-ico">
                      <CapIcon id={cap.id} size={22} className="gl" />
                    </span>
                    <span className="cap-tile-label">{cap.shortTitle}</span>
                  </button>
                );
              })}
            </div>

            <div ref={cardWrapRef} className="cap-card-wrap">
              <div key={current.id} className="cap-card" role="tabpanel">
                <div className="cap-card-top">
                  <div className="cap-card-emo">
                    <CapIcon id={current.id} size={28} className="gl" />
                  </div>
                  <h3 className="cap-card-h">{current.title}</h3>
                  <p className="cap-card-d">{current.description}</p>
                </div>

                <div className="cap-card-bottom">
                  <div className="cap-skill-row">
                    {current.skills.map((sk, sIdx) => (
                      <button
                        key={sk.name}
                        type="button"
                        className={`cap-tb ${sIdx === activeSkillIdx ? 'active' : ''}`}
                        onClick={() => setActiveSkillIdx(sIdx)}
                      >
                        {sk.name}
                      </button>
                    ))}
                  </div>
                  <div className="cap-skill-note">
                    {current.skills[activeSkillIdx]?.detail}
                  </div>
                </div>

                <div className="cap-card-char">
                  <CapabilityArt id={current.id} />
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Vertical Cream Card Stack */}
          <div className="cap-mobile-stack">
            {CAPABILITIES.map((cap) => (
              <div key={cap.id} className="cap-card">
                <div className="cap-card-top">
                  <div className="cap-card-emo">
                    <CapIcon id={cap.id} size={26} className="gl" />
                  </div>
                  <h3 className="cap-card-h">{cap.title}</h3>
                  <p className="cap-card-d">{cap.description}</p>
                </div>

                <div className="cap-card-char">
                  <CapabilityArt id={cap.id} />
                </div>

                <div className="cap-card-bottom">
                  <div className="cap-skill-row">
                    {cap.skills.map((sk) => (
                      <span key={sk.name} className="cap-tb">
                        {sk.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Full-Bleed Lime Tools Ribbon */}
      <section
        className="x on-lime skills-sec"
        aria-label={`Tools and skills: ${SKILLS_RIBBON.join(', ')}`}
      >
        <div className="lm-viewport">
          <div className="lm-row">
            {SKILLS_RIBBON.map((skill) => (
              <span key={`a-${skill}`} className="lm-item">
                <span>{skill}</span>
                <span className="lm-sep" aria-hidden="true">
                  •
                </span>
              </span>
            ))}
            {SKILLS_RIBBON.map((skill) => (
              <span key={`b-${skill}`} className="lm-item lm-dup" aria-hidden="true">
                <span>{skill}</span>
                <span className="lm-sep">•</span>
              </span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
