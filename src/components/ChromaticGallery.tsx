'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { CHROMATIC_POSTERS, ChromaticFormat } from '@/data/portfolio';
import { GalleryStageItem, ThreeGalleryStage } from './ThreeGalleryStage';

const FORMAT_TABS: { key: 'All' | ChromaticFormat; label: string }[] = [
  { key: 'All', label: 'All Editions' },
  { key: 'Poster', label: 'Posters 3:4' },
  { key: 'Laptop', label: 'Laptop 16:9' },
  { key: 'Phone', label: 'Phone 9:16' },
  { key: 'Square', label: 'Square Prints 1:1' },
];

export const ChromaticGallery: React.FC = () => {
  const [format, setFormat] = useState<'All' | ChromaticFormat>('All');

  const stageItems: GalleryStageItem[] = useMemo(() => {
    const filtered =
      format === 'All'
        ? CHROMATIC_POSTERS
        : CHROMATIC_POSTERS.filter((p) => p.format === format);
    return filtered.map((p, idx) => ({
      id: p.id,
      index: String(idx + 1).padStart(2, '0'),
      title: p.title,
      tag: p.tag,
      style: p.style,
      src: p.src,
      aspect: p.aspect,
      sizeLabel: p.sizeLabel,
      palette: p.palette,
    }));
  }, [format]);

  return (
    <section
      id="work-chromatic"
      className="sub-sec chro-wrap-3d"
      aria-label="Chromatic Editions Three.js scroll gallery"
    >
      <div className="wrap chro-head">
        <div>
          <div className="sec-eyebrow" style={{ marginBottom: 10 }}>
            <span className="live-dot" />
            <span>03.2 · Chromatic Editions · Three.js 3D Gallery</span>
          </div>
          <h3 className="chro-title">
            Chromatic Editions<span>.</span>
          </h3>
          <p className="chro-sub">
            21 full-color editions spanning 3:4 Posters, 16:9 Laptop Wallpapers, 9:16 Phone
            Lockscreens, and 1:1 Archival Cotton-Paper Prints. Scroll smoothly to glide through
            the curved Three.js WebGL stage — filter by size or download any plate directly.
          </p>
        </div>

        <Link href="/work/chromatic-editions" className="pill pill-signal">
          <span>Full Case Study</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>

      <ThreeGalleryStage
        id="chromatic-stage"
        items={stageItems}
        accentHex="#c7ff3e"
        scrollPerItemVh={42}
        toolbarLeft={
          <div className="tg-filters" role="tablist" aria-label="Filter editions by format">
            {FORMAT_TABS.map((tab) => {
              const count =
                tab.key === 'All'
                  ? CHROMATIC_POSTERS.length
                  : CHROMATIC_POSTERS.filter((p) => p.format === tab.key).length;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={format === tab.key}
                  className={`tg-filter-btn ${format === tab.key ? 'active' : ''}`}
                  onClick={() => setFormat(tab.key)}
                >
                  <span>{tab.label}</span>
                  <sup className="mono">{count}</sup>
                </button>
              );
            })}
          </div>
        }
      />
    </section>
  );
};
