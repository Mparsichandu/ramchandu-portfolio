import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, Contrast } from 'lucide-react';
import { ILLUSTRATIONS } from '../data/portfolio';

export const IllustrationsGallery: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [inverted, setInverted] = useState(false);

  useEffect(() => {
    if (openIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenIdx(null);
      if (e.key === 'ArrowRight') setOpenIdx((i) => (i === null ? 0 : (i + 1) % ILLUSTRATIONS.length));
      if (e.key === 'ArrowLeft')
        setOpenIdx((i) => (i === null ? 0 : (i - 1 + ILLUSTRATIONS.length) % ILLUSTRATIONS.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openIdx]);

  const active = openIdx !== null ? ILLUSTRATIONS[openIdx] : null;

  return (
    <div className="wrap illu-wrap" aria-label="Ink portrait illustrations showcase">
      <div className="illu-head">
        <div>
          <div className="sec-eyebrow" style={{ marginBottom: 10 }}>
            <span className="live-dot" />
            <span>03.2 · Visual Illustrations</span>
          </div>
          <h3 className="illu-title">
            Ink Portraits<span>.</span>
          </h3>
          <p className="illu-sub">
            A cohesive 7-piece black-and-white ink bust series anchored by bold contrast and
            minimal line highlights. Click any plate to inspect full size.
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

      <div className={`illu-grid ${inverted ? 'inverted' : ''}`}>
        {ILLUSTRATIONS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`illu-card ${item.featured ? 'featured' : ''}`}
            onClick={() => setOpenIdx(idx)}
            aria-label={`View illustration ${item.index}: ${item.title}`}
          >
            <div className="illu-art">
              <img src={item.src} alt={`${item.title} — ${item.style}`} loading="lazy" />
              <span className="illu-zoom-chip">Zoom ↗</span>
            </div>
            <div className="illu-meta">
              <div className="illu-meta-left">
                <span className="illu-idx mono">{item.index}</span>
                <strong>{item.title}</strong>
              </div>
              <span className="illu-style mono">{item.featured ? 'Featured' : 'Ink'}</span>
            </div>
          </button>
        ))}
      </div>

      {active && openIdx !== null && (
        <div
          className="illu-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={() => setOpenIdx(null)}
        >
          <div className="illu-lb-panel" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="illu-lb-close"
              onClick={() => setOpenIdx(null)}
              aria-label="Close lightbox"
            >
              <X size={20} />
            </button>

            <div className={`illu-lb-frame ${inverted ? 'inverted' : ''}`}>
              <img src={active.src} alt={active.title} />
            </div>

            <div className="illu-lb-foot">
              <div>
                <span className="mono illu-lb-count">
                  {active.index} / 0{ILLUSTRATIONS.length}
                </span>
                <h4 className="illu-lb-title">{active.title}</h4>
                <p className="illu-lb-style">{active.style}</p>
              </div>

              <div className="illu-lb-nav">
                <button
                  type="button"
                  className="illu-lb-btn"
                  onClick={() =>
                    setOpenIdx((openIdx - 1 + ILLUSTRATIONS.length) % ILLUSTRATIONS.length)
                  }
                  aria-label="Previous illustration"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="illu-lb-btn"
                  onClick={() => setOpenIdx((openIdx + 1) % ILLUSTRATIONS.length)}
                  aria-label="Next illustration"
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
