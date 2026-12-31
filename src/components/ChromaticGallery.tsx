import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { CHROMATIC_POSTERS } from '../data/portfolio';

export const ChromaticGallery: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  useEffect(() => {
    if (openIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenIdx(null);
      if (e.key === 'ArrowRight') {
        setOpenIdx((i) => (i === null ? 0 : (i + 1) % CHROMATIC_POSTERS.length));
      }
      if (e.key === 'ArrowLeft') {
        setOpenIdx((i) =>
          i === null ? 0 : (i - 1 + CHROMATIC_POSTERS.length) % CHROMATIC_POSTERS.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openIdx]);

  const active = openIdx !== null ? CHROMATIC_POSTERS[openIdx] : null;

  return (
    <div className="wrap chro-wrap" aria-label="Chromatic Editions graphic illustration series">
      <div className="chro-head">
        <div>
          <div className="sec-eyebrow" style={{ marginBottom: 10 }}>
            <span className="live-dot" />
            <span>03.3 · Project 06 · Graphic Editions</span>
          </div>
          <h3 className="chro-title">
            Chromatic Posters<span>.</span>
          </h3>
          <p className="chro-sub">
            Five distinct full-color graphic poster studies exploring neo-woodblock waves,
            symmetrical folk art, geometric pop-art portraiture, architectural risograph, and
            retro-futuristic sound design.
          </p>
        </div>

        <Link to="/work/chromatic-editions" className="pill pill-signal">
          <span>Full Case Study</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>

      <div className="chro-grid">
        {CHROMATIC_POSTERS.map((poster, idx) => (
          <button
            key={poster.id}
            type="button"
            className={`chro-card ${idx === 0 ? 'lead' : ''}`}
            onClick={() => setOpenIdx(idx)}
            aria-label={`Inspect ${poster.index}: ${poster.title}`}
          >
            <div className="chro-art">
              <img src={poster.src} alt={`${poster.title} — ${poster.style}`} loading="lazy" />
              <span className="chro-style-pill">{poster.tag}</span>
              <span className="chro-zoom-chip">View Plate ↗</span>
            </div>

            <div className="chro-meta">
              <div className="chro-meta-top">
                <span className="chro-idx mono">{poster.index}</span>
                <strong>{poster.title}</strong>
              </div>
              <span className="chro-style-sub">{poster.style}</span>
              <div className="chro-swatches" aria-label={`Color palette for ${poster.title}`}>
                {poster.palette.map((hex) => (
                  <span
                    key={hex}
                    className="chro-swatch"
                    style={{ background: hex }}
                    title={hex}
                  />
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>

      {active && openIdx !== null && (
        <div
          className="illu-lightbox chro-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={() => setOpenIdx(null)}
        >
          <div className="illu-lb-panel chro-lb-panel" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="illu-lb-close"
              onClick={() => setOpenIdx(null)}
              aria-label="Close lightbox"
            >
              <X size={20} />
            </button>

            <div className="chro-lb-frame">
              <img src={active.src} alt={active.title} />
            </div>

            <div className="illu-lb-foot">
              <div>
                <span className="mono illu-lb-count">
                  {active.index} / 0{CHROMATIC_POSTERS.length} · {active.tag}
                </span>
                <h4 className="illu-lb-title">{active.title}</h4>
                <p className="illu-lb-style">{active.style}</p>
                <div className="chro-lb-palette">
                  {active.palette.map((hex) => (
                    <span key={hex} className="chro-lb-chip">
                      <i style={{ background: hex }} />
                      <em className="mono">{hex}</em>
                    </span>
                  ))}
                </div>
              </div>

              <div className="illu-lb-nav">
                <button
                  type="button"
                  className="illu-lb-btn"
                  onClick={() =>
                    setOpenIdx((openIdx - 1 + CHROMATIC_POSTERS.length) % CHROMATIC_POSTERS.length)
                  }
                  aria-label="Previous poster"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="illu-lb-btn"
                  onClick={() => setOpenIdx((openIdx + 1) % CHROMATIC_POSTERS.length)}
                  aria-label="Next poster"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
