'use client';

import React from 'react';
import { PROJECTS } from '../data/portfolio';

interface ProjectMockupProps {
  slug: string;
  compact?: boolean;
}

/**
 * Displays the real extracted Figma screenshot for each project when available.
 * Falls back to a sharp HTML/CSS mockup for StudentNest (whose BatterySmart Figma
 * URL currently returns HTTP 404).
 */
export const ProjectMockup: React.FC<ProjectMockupProps> = ({ slug, compact = false }) => {
  const project = PROJECTS.find((p) => p.slug === slug);

  // Real Figma screenshots extracted directly from Ram Chandu's Figma files
  if (project && project.image.startsWith('/images/projects/')) {
    const isCover = project.coverFit === 'cover';
    const isFlush = isCover || project.coverFit === 'contain-flush';
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: project.coverBg ?? '#171816',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: isFlush ? 0 : compact ? '10px' : '18px',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <img
          src={project.image}
          alt={`${project.title} — Figma mockup`}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: isCover ? 'cover' : 'contain',
            borderRadius: isFlush ? 0 : '8px',
            boxShadow: isFlush ? 'none' : '0 10px 28px rgba(0, 0, 0, 0.14)',
          }}
        />
      </div>
    );
  }

  // Fallback crisp HTML/CSS mockup for StudentNest (BatterySmart URL returned 404)
  const s = compact ? 0.88 : 1;
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background:
          'radial-gradient(circle at 80% 22%, rgba(185,167,238,0.24), transparent 46%), linear-gradient(145deg, #171816 0%, #0f100e 100%)',
        padding: `${18 * s}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: `${12 * s}px`,
        position: 'relative',
        overflow: 'hidden',
        color: '#10110f',
      }}
    >
      <div
        style={{
          width: '86%',
          height: '82%',
          background: '#f2f0e8',
          borderRadius: `${16 * s}px`,
          padding: `${12 * s}px`,
          display: 'grid',
          gridTemplateColumns: '0.32fr 0.68fr',
          gap: `${10 * s}px`,
          boxShadow: '0 22px 46px rgba(0,0,0,0.48)',
        }}
      >
        <div
          style={{
            background: '#10110f',
            color: '#f2f0e8',
            borderRadius: `${10 * s}px`,
            padding: `${9 * s}px`,
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          <div style={{ fontFamily: 'var(--display)', fontSize: `${8.5 * s}px`, fontWeight: 600, color: '#b9a7ee' }}>
            StudentNest
          </div>
          {['Explore', 'Saved', 'Campus', 'Guides'].map((nav, i) => (
            <div
              key={nav}
              style={{
                fontSize: `${6.8 * s}px`,
                padding: '4px 6px',
                borderRadius: 6,
                background: i === 0 ? '#c7ff3e' : 'transparent',
                color: i === 0 ? '#10110f' : '#9b9d95',
                fontWeight: i === 0 ? 700 : 500,
              }}
            >
              {nav}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--display)', fontSize: `${10 * s}px`, fontWeight: 600 }}>Student Feed</span>
            <span style={{ fontSize: `${6 * s}px`, padding: '2px 7px', borderRadius: 99, background: '#b9a7ee', fontWeight: 700 }}>
              Clear Nav
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', flex: 1 }}>
            {['North Block', 'Quiet Study', 'Transit Hub', 'Shared Loft'].map((item, idx) => (
              <div
                key={item}
                style={{
                  background: idx === 0 ? '#10110f' : 'rgba(16,17,15,0.06)',
                  color: idx === 0 ? '#f2f0e8' : '#10110f',
                  borderRadius: 8,
                  padding: '6px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ width: '55%', height: 4, borderRadius: 99, background: idx === 0 ? '#c7ff3e' : '#b9a7ee' }} />
                <div style={{ fontSize: `${6.8 * s}px`, fontWeight: 700 }}>{item}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
