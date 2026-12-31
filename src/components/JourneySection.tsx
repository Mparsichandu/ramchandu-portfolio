'use client';

import React from 'react';
import { EDUCATION_CARD, EXPERIENCE_CARD } from '../data/portfolio';
import { GlyphText, RevealHeading } from './GlyphText';

export const JourneySection: React.FC = () => {
  return (
    <section id="journey" className="sec labs-sec x">
      <div className="wrap">
        <div className="sec-eyebrow">
          <span className="live-dot" />
          <span>04 · Experience &amp; Education</span>
        </div>
        <div className="sec-head">
          <RevealHeading id="labs-h">
            <GlyphText text="Journey" />
          </RevealHeading>
        </div>
        <p className="labs-lead reveal-up" data-reveal>
          Hands-on internship experience shipping client UI/UX flows paired with a strong Computer
          Science foundation that bridges Figma craft and front-end engineering.
        </p>

        <div className="lx-grid" id="labs-list">
          {[EXPERIENCE_CARD, EDUCATION_CARD].map((card) => (
            <article className="lx-card reveal-up" data-reveal key={card.title}>
              <div>
                <div className="lx-head">
                  <span className="lx-badge">
                    <span className="live-dot" />
                    {card.badge}
                  </span>
                  <span className="lx-date">{card.date}</span>
                </div>
                <h3 className="lx-title" style={{ marginTop: 22 }}>
                  {card.title}
                </h3>
                <p className="lx-sub">{card.sub}</p>
                <ul className="lx-bullets">
                  {card.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
              <div className="lx-tags">
                {card.tags.map((t) => (
                  <span key={t} className="lx-tag">
                    {t}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
