'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { ContactFooter } from '@/components/ContactFooter';
import { Glyph } from '@/components/Glyphs';
import { ProjectMockup } from '@/components/ProjectMockups';
import { StoreLensPrototype } from '@/components/StoreLensPrototype';
import {
  InteriorWireframeExplorer,
  JuicePrototype,
  StudentNestPrototype,
} from '@/components/CaseStudyPrototypes';
import { PROJECTS } from '@/data/portfolio';
import { useRevealObserver } from '@/hooks/useReveal';

export const CaseStudyPage: React.FC<{ slug: string }> = ({ slug }) => {
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  const project = PROJECTS[idx >= 0 ? idx : 0];
  const isIllustration = project.categories.includes('Illustration');
  const prev = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(idx + 1) % PROJECTS.length];

  // Clean image-only viewer list (NOT book style!) for hero + gallery mockups
  const viewerImages = useMemo(() => {
    const list: { src: string; caption: string; bg?: string }[] = [];
    if (project.gallery && project.gallery.length > 0) {
      project.gallery.forEach((g) => list.push({ src: g.src, caption: g.caption, bg: g.bg }));
    } else if (project.image.startsWith('/images/projects/')) {
      list.push({ src: project.image, caption: project.title, bg: project.coverBg });
    }
    return list;
  }, [project]);

  const [zoomIndex, setZoomIndex] = useState<number | null>(null);
  const [imgScale, setImgScale] = useState(1);
  const [imgPan, setImgPan] = useState({ x: 0, y: 0 });
  const dragRef = React.useRef({ active: false, sx: 0, sy: 0, px: 0, py: 0 });

  useEffect(() => {
    if (zoomIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomIndex(null);
        setImgScale(1);
        setImgPan({ x: 0, y: 0 });
      }
      if (e.key === 'ArrowRight' && viewerImages.length > 1) {
        setImgScale(1);
        setImgPan({ x: 0, y: 0 });
        setZoomIndex((i) => (i === null ? 0 : (i + 1) % viewerImages.length));
      }
      if (e.key === 'ArrowLeft' && viewerImages.length > 1) {
        setImgScale(1);
        setImgPan({ x: 0, y: 0 });
        setZoomIndex((i) => (i === null ? 0 : (i - 1 + viewerImages.length) % viewerImages.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [zoomIndex, viewerImages.length]);

  useRevealObserver(`case-${project.slug}`);

  const activeZoom = zoomIndex !== null ? viewerImages[zoomIndex] : null;

  return (
    <>
      <main className="page-shell">
        <div className="wrap">
          <div className="cs-topbar">
            <Link href="/work" className="pill pill-line">
              ← All work
            </Link>
            <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>
              Case {project.index} / 0{PROJECTS.length}
            </span>
            <div style={{ display: 'flex', gap: 10 }}>
              <Link href={`/work/${prev.slug}`} className="pill pill-line">
                ← {prev.shortTitle}
              </Link>
              <Link href={`/work/${next.slug}`} className="pill pill-signal">
                {next.shortTitle} →
              </Link>
            </div>
          </div>

          <div className="cs-title-row">
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {project.tags.map((t) => (
                  <span key={t} className="lx-tag">
                    {t}
                  </span>
                ))}
              </div>
              <h1>
                <span className="gs-ul in-view">
                  {project.shortTitle}
                  <span className="gs-swap" style={{ marginLeft: '0.14em' }}>
                    <Glyph name="cross" />
                  </span>
                </span>
              </h1>
              <p className="cs-lede">{project.summary}</p>
            </div>

            {project.figmaUrl && (
              <a
                href={project.figmaUrl}
                target="_blank"
                rel="noreferrer"
                className="pill pill-lg pill-signal"
              >
                Open in Figma ↗
              </a>
            )}
          </div>

          <dl className="cs-facts">
            <div>
              <dt>Project</dt>
              <dd>{project.title}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>{project.role}</dd>
            </div>
            <div>
              <dt>Timeline</dt>
              <dd>{project.date ?? 'Figma Portfolio Piece'}</dd>
            </div>
            <div>
              <dt>Scope</dt>
              <dd>{project.scope}</dd>
            </div>
            <div>
              <dt>Figma File</dt>
              <dd>
                {project.figmaUrl ? (
                  <a
                    href={project.figmaUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--signal)' }}
                  >
                    View file ↗
                  </a>
                ) : (
                  <span style={{ color: 'var(--muted)' }}>Private / Case summary</span>
                )}
              </dd>
            </div>
          </dl>

          <div
            className="cs-hero-img"
            onClick={() => {
              if (viewerImages.length > 0) {
                setImgScale(1);
                setImgPan({ x: 0, y: 0 });
                setZoomIndex(0);
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="Open full-screen image viewer"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && viewerImages.length > 0) {
                setImgScale(1);
                setImgPan({ x: 0, y: 0 });
                setZoomIndex(0);
              }
            }}
          >
            <ProjectMockup slug={project.slug} />
          </div>

          {/* Key Outcome / Impact Metrics */}
          <div className="cs-impact-grid">
            {project.caseStudy.impactStats.map((stat) => (
              <div key={stat.label} className="cs-impact-card">
                <span className="cs-impact-val">{stat.value}</span>
                <span className="cs-impact-lbl">{stat.label}</span>
              </div>
            ))}
          </div>

          {/* Live Clickable Interactive Prototypes */}
          {(project.slug === 'storelens' ||
            project.slug === 'juice-ordering-app' ||
            project.slug === 'home-interior-wireframe' ||
            project.slug === 'studentnest') && (
            <div className="cs-section">
              <span className="cs-sec-label">Interactive Prototype</span>
              <div className="cs-sec-body">
                {project.slug === 'storelens' && <StoreLensPrototype />}
                {project.slug === 'juice-ordering-app' && <JuicePrototype />}
                {project.slug === 'home-interior-wireframe' && <InteriorWireframeExplorer />}
                {project.slug === 'studentnest' && <StudentNestPrototype />}
              </div>
            </div>
          )}

          {/* 01 / Existing vs. My Redesign */}
          <div className="cs-section">
            <span className="cs-sec-label">01 / Existing vs. Mine</span>
            <div className="cs-sec-body">
              <div className="cs-vs-grid">
                <div className="cs-vs-card">
                  <h3>Existing / Problem</h3>
                  <p>{project.problem}</p>
                </div>
                <div className="cs-vs-card mine">
                  <h3>My Redesign / Solution</h3>
                  <p>{project.solution}</p>
                </div>
              </div>

              <div className="cs-compare-wrap">
                <table className="cs-compare-table">
                  <thead>
                    <tr>
                      <th>Area</th>
                      <th>Existing Approach</th>
                      <th className="col-mine">My Redesign</th>
                    </tr>
                  </thead>
                  <tbody>
                    {project.caseStudy.comparison.map((row) => (
                      <tr key={row.dimension}>
                        <td className="col-dim">{row.dimension}</td>
                        <td className="col-old">{row.existing}</td>
                        <td className="col-mine">{row.mine}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* 02 / What We Did (Process Followed) */}
          <div className="cs-section">
            <span className="cs-sec-label">02 / What We Did</span>
            <div className="cs-sec-body">
              <p>Step-by-step UX process followed for <strong>{project.title}</strong>:</p>
              <ul className="cs-feats">
                {project.caseStudy.whatWeDid.map((s) => (
                  <li key={s.step}>
                    <span className="num">{s.step}</span>
                    <div>
                      <strong style={{ display: 'block', marginBottom: 4, color: 'var(--fg)' }}>
                        {s.title}
                      </strong>
                      <span style={{ color: 'var(--muted)' }}>{s.detail}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 03 / What We Achieved */}
          <div className="cs-section">
            <span className="cs-sec-label">03 / What We Achieved</span>
            <div className="cs-sec-body">
              <ul className="cs-feats" style={{ marginTop: 0 }}>
                {project.caseStudy.whatWeAchieved.map((item, i) => (
                  <li key={item}>
                    <span className="num">0{i + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="cs-takeaway">
                Key Takeaway: {project.caseStudy.takeaway}
              </div>
            </div>
          </div>

          {project.gallery && project.gallery.length > 0 && (
            <div className="cs-section">
              <span className="cs-sec-label">
                {project.isLiveFigma ? '04 / Mockups & Screens' : '04 / Poster Plates'}
              </span>
              <div className="cs-sec-body">
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: isIllustration
                      ? 'repeat(auto-fit, minmax(220px, 1fr))'
                      : 'repeat(auto-fit, minmax(260px, 1fr))',
                    gap: 18,
                  }}
                >
                  {project.gallery.map((g, gIdx) => (
                    <button
                      key={g.src}
                      type="button"
                      onClick={() => {
                        setImgScale(1);
                        setImgPan({ x: 0, y: 0 });
                        setZoomIndex(gIdx);
                      }}
                      style={{
                        textAlign: 'left',
                        borderRadius: 18,
                        overflow: 'hidden',
                        border: '1px solid var(--line)',
                        background: 'var(--tile-a)',
                        display: 'flex',
                        flexDirection: 'column',
                        cursor: 'zoom-in',
                      }}
                    >
                      <div
                        style={{
                          aspectRatio: isIllustration ? '3 / 4' : '16 / 10',
                          minHeight: 0,
                          background: g.bg ?? '#10110f',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: isIllustration ? 0 : 8,
                          overflow: 'hidden',
                        }}
                      >
                        <img
                          src={g.src}
                          alt={g.caption}
                          loading="lazy"
                          style={{
                            width: isIllustration ? '100%' : 'auto',
                            height: isIllustration ? '100%' : 'auto',
                            maxWidth: '100%',
                            maxHeight: '100%',
                            objectFit: isIllustration ? 'cover' : 'contain',
                            borderRadius: isIllustration ? 0 : 6,
                          }}
                        />
                      </div>
                      <span
                        style={{
                          padding: '12px 14px',
                          fontSize: '0.84rem',
                          color: 'var(--muted)',
                          lineHeight: 1.4,
                        }}
                      >
                        {g.caption}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="cs-section">
            <span className="cs-sec-label">{project.gallery?.length ? '05' : '04'} / Tools &amp; Methods</span>
            <div className="cs-sec-body">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {project.tools.map((tool) => (
                  <span key={tool} className="pill pill-line">
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="cs-section">
            <span className="cs-sec-label">{project.gallery?.length ? '06' : '05'} / All Case Studies</span>
            <div className="cs-sec-body">
              <Link href={`/work/${next.slug}`} className="pill pill-lg pill-solid">
                <span>Next: {next.title}</span>
                <span className="pill-arrow slide-r">→</span>
              </Link>
              <div className="cs-switcher">
                {PROJECTS.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/work/${p.slug}`}
                    className={`pill ${p.slug === project.slug ? 'pill-signal' : 'pill-line'}`}
                  >
                    {p.index} · {p.shortTitle}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Clean Full-Screen Zoomable Image-Only Lightbox (NOT book style!) */}
      {activeZoom && zoomIndex !== null && (
        <div
          className="cs-img-viewer"
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen project image viewer"
          onClick={() => {
            setZoomIndex(null);
            setImgScale(1);
            setImgPan({ x: 0, y: 0 });
          }}
        >
          <div className="civ-topbar" onClick={(e) => e.stopPropagation()}>
            <span className="mono civ-count">
              {String(zoomIndex + 1).padStart(2, '0')} / {String(viewerImages.length).padStart(2, '0')}
            </span>
            <div className="civ-acts">
              <button
                type="button"
                className="mr-ico-btn"
                onClick={() => {
                  setImgScale((s) => {
                    if (s > 1) {
                      setImgPan({ x: 0, y: 0 });
                      return 1;
                    }
                    return 2;
                  });
                }}
                aria-label={imgScale > 1 ? 'Zoom out' : 'Zoom in'}
              >
                {imgScale > 1 ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
              </button>
              <button
                type="button"
                className="mr-ico-btn close"
                onClick={() => {
                  setZoomIndex(null);
                  setImgScale(1);
                  setImgPan({ x: 0, y: 0 });
                }}
                aria-label="Close image viewer"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          <div
            className={`civ-stage ${imgScale > 1 ? 'zoomed' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              setImgScale((s) => {
                if (s > 1) {
                  setImgPan({ x: 0, y: 0 });
                  return 1;
                }
                return 2;
              });
            }}
            onPointerDown={(e) => {
              if (imgScale <= 1) return;
              e.stopPropagation();
              dragRef.current = {
                active: true,
                sx: e.clientX,
                sy: e.clientY,
                px: imgPan.x,
                py: imgPan.y,
              };
              (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!dragRef.current.active) return;
              setImgPan({
                x: dragRef.current.px + (e.clientX - dragRef.current.sx),
                y: dragRef.current.py + (e.clientY - dragRef.current.sy),
              });
            }}
            onPointerUp={() => {
              dragRef.current.active = false;
            }}
          >
            <img
              src={activeZoom.src}
              alt={activeZoom.caption}
              draggable={false}
              style={{
                transform: `translate3d(${imgPan.x}px, ${imgPan.y}px, 0) scale(${imgScale})`,
              }}
            />
          </div>

          <div className="civ-foot" onClick={(e) => e.stopPropagation()}>
            {viewerImages.length > 1 && (
              <button
                type="button"
                className="mr-nav-btn"
                onClick={() => {
                  setImgScale(1);
                  setImgPan({ x: 0, y: 0 });
                  setZoomIndex((zoomIndex - 1 + viewerImages.length) % viewerImages.length);
                }}
                aria-label="Previous image"
              >
                <ChevronLeft size={16} />
                <span className="mono">Prev</span>
              </button>
            )}
            <span className="civ-cap">{activeZoom.caption}</span>
            {viewerImages.length > 1 && (
              <button
                type="button"
                className="mr-nav-btn next"
                onClick={() => {
                  setImgScale(1);
                  setImgPan({ x: 0, y: 0 });
                  setZoomIndex((zoomIndex + 1) % viewerImages.length);
                }}
                aria-label="Next image"
              >
                <span className="mono">Next</span>
                <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
      )}

      <ContactFooter />
    </>
  );
};
