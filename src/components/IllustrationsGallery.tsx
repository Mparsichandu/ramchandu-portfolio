'use client';

import React, { useMemo, useState } from 'react';
import { Contrast } from 'lucide-react';
import { ILLUSTRATIONS } from '@/data/portfolio';
import { GalleryStageItem, ThreeGalleryStage } from './ThreeGalleryStage';

export const IllustrationsGallery: React.FC = () => {
  const [inverted, setInverted] = useState(false);

  const stageItems: GalleryStageItem[] = useMemo(
    () =>
      ILLUSTRATIONS.map((item) => ({
        id: item.id,
        index: item.index,
        title: item.title,
        tag: item.featured ? 'Featured Ink Bust' : 'Ink Bust',
        style: item.style,
        src: item.src,
        aspect: 1,
        sizeLabel: '1:1 · 1024×1024',
        featured: item.featured,
      })),
    []
  );

  return (
    <section
      id="work-ink"
      className="sub-sec illu-wrap-3d"
      aria-label="Ink Portraits Three.js scroll gallery"
    >
      <div className="wrap illu-head">
        <div>
          <div className="sec-eyebrow" style={{ marginBottom: 10 }}>
            <span className="live-dot" />
            <span>03.3 · Ink Portraits · Three.js 3D Gallery</span>
          </div>
          <h3 className="illu-title">
            Ink Portraits<span>.</span>
          </h3>
          <p className="illu-sub">
            A cohesive 7-piece black-and-white ink bust series driven by the same Three.js WebGL
            curved stage. Toggle <strong>Obsidian Invert</strong> to flip the GLSL shader in
            real time into crisp white-ink chalk on dark obsidian.
          </p>
        </div>

        <button
          type="button"
          className={`illu-mode-btn ${inverted ? 'active' : ''}`}
          onClick={() => setInverted((v) => !v)}
          aria-pressed={inverted}
        >
          <Contrast size={15} aria-hidden="true" />
          <span>{inverted ? 'Obsidian Invert: On' : 'Preview Obsidian Invert'}</span>
        </button>
      </div>

      <ThreeGalleryStage
        id="ink-stage"
        items={stageItems}
        invert={inverted}
        lightPaperBg={!inverted}
        accentHex="#f2f0e8"
        scrollPerItemVh={48}
        toolbarLeft={
          <span className="mono tg-sub-label">
            7 MONOCHROME PLATES · REAL-TIME GLSL {inverted ? 'INVERT SHADER ON' : 'INK-ON-PAPER'}
          </span>
        }
      />
    </section>
  );
};
