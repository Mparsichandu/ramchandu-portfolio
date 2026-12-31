import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ContactFooter } from '../components/ContactFooter';
import { Glyph } from '../components/Glyphs';
import { ProjectMockup } from '../components/ProjectMockups';
import { PROJECTS } from '../data/portfolio';
import { useRevealObserver } from '../hooks/useReveal';
import { useSeo } from '../hooks/useSeo';

export const CaseStudyPage: React.FC = () => {
  const { slug } = useParams();
  const [zoomImg, setZoomImg] = useState<{ src?: string; caption?: string } | null>(null);

  useEffect(() => {
    if (!zoomImg) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomImg(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomImg]);

  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  const project = PROJECTS[idx >= 0 ? idx : 0];
  const isIllustration = project.categories.includes('Illustration');
  const prev = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(idx + 1) % PROJECTS.length];

  useRevealObserver(`case-${project.slug}`);
  useSeo({
    title: `${project.title} — Case Study | Ram Chandu`,
    description: `${project.summary} Designed by Mudedla Parsi Ram Chandu (${project.role}).`,
    path: `/work/${project.slug}`,
    image: project.image.startsWith('/images/projects/') ? project.image : undefined,
  });

  return (
    <>
      <main className="page-shell">
        <div className="wrap">
          <div className="cs-topbar">
            <Link to="/work" className="pill pill-line">
              ← All work
            </Link>
            <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>
              Case {project.index} / 0{PROJECTS.length}
            </span>
            <div style={{ display: 'flex', gap: 10 }}>
              <Link to={`/work/${prev.slug}`} className="pill pill-line">
                ← {prev.shortTitle}
              </Link>
              <Link to={`/work/${next.slug}`} className="pill pill-signal">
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
            onClick={() => setZoomImg({ src: project.image.startsWith('/images/projects/') ? project.image : undefined, caption: project.title })}
            role="button"
            tabIndex={0}
            aria-label="Zoom project visual preview"
            onKeyDown={(e) => {
              if (e.key === 'Enter') setZoomImg({ src: project.image.startsWith('/images/projects/') ? project.image : undefined, caption: project.title });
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
                {project.isLiveFigma ? '04 / Figma Screens' : '04 / Poster Plates'}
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
                  {project.gallery.map((g) => (
                    <button
                      key={g.src}
                      type="button"
                      onClick={() => setZoomImg({ src: g.src, caption: g.caption })}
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
                          aspectRatio: isIllustration ? '3 / 4' : '4 / 3',
                          minHeight: 0,
                          background: g.bg ?? '#1a1b18',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: isIllustration ? 0 : 10,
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
              <Link to={`/work/${next.slug}`} className="pill pill-lg pill-solid">
                <span>Next: {next.title}</span>
                <span className="pill-arrow slide-r">→</span>
              </Link>
              <div className="cs-switcher">
                {PROJECTS.map((p) => (
                  <Link
                    key={p.slug}
                    to={`/work/${p.slug}`}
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

      {zoomImg && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Expanded project mockup"
          onClick={() => setZoomImg(null)}
        >
          {zoomImg.src ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <img
                src={zoomImg.src}
                alt={zoomImg.caption ?? project.title}
                style={{
                  maxWidth: 'min(1160px, 94vw)',
                  maxHeight: '82vh',
                  objectFit: 'contain',
                  background: isIllustration ? '#141512' : '#ececec',
                  borderRadius: isIllustration ? 16 : 0,
                }}
              />
              {zoomImg.caption && (
                <span style={{ color: 'var(--fg)', fontSize: '0.9rem', textAlign: 'center' }}>
                  {zoomImg.caption}
                </span>
              )}
            </div>
          ) : (
            <div style={{ width: 'min(1040px, 92vw)', aspectRatio: '4 / 3', borderRadius: 24, overflow: 'hidden' }}>
              <ProjectMockup slug={project.slug} />
            </div>
          )}
        </div>
      )}

      <ContactFooter />
    </>
  );
};
