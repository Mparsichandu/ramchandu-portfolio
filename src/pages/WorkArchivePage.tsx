import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ContactFooter } from '../components/ContactFooter';
import { Glyph } from '../components/Glyphs';
import { ProjectMockup } from '../components/ProjectMockups';
import { PROJECTS, ProjectCategory } from '../data/portfolio';
import { useRevealObserver } from '../hooks/useReveal';
import { useSeo } from '../hooks/useSeo';

const FILTERS: ('All' | ProjectCategory)[] = [
  'All',
  'Mobile',
  'Web',
  'Design System',
  'Research',
  'Wireframe',
  'Illustration',
];

export const WorkArchivePage: React.FC = () => {
  const [filter, setFilter] = useState<'All' | ProjectCategory>('All');
  const navigate = useNavigate();
  useRevealObserver(`archive-${filter}`);
  useSeo({
    title: 'Projects & Case Studies — Ram Chandu | UI/UX Designer',
    description:
      'Explore 6 UI/UX case studies and visual design projects by Mudedla Parsi Ram Chandu covering mobile-first redesigns, SaaS onboarding, Figma design systems, wireframes, and full-color graphic poster editions.',
    path: '/work',
  });

  const items = useMemo(() => {
    if (filter === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.categories.includes(filter));
  }, [filter]);

  return (
    <>
      <main className="page-shell">
        <div className="wrap">
          <div className="wk-head">
            <h1>
              <span className="gs-ul in-view">
                W
                <span className="gs-swap">
                  <Glyph name="clover" />
                </span>
                rk<span style={{ color: 'var(--signal)' }}>.</span>
              </span>
            </h1>
            <p>
              {PROJECTS.length} case studies &amp; creative projects covering mobile-first
              redesigns, SaaS onboarding, design systems, usability audits, responsive wireframes,
              and graphic poster art.
            </p>
          </div>

          <div className="tabs" id="pg-tabs">
            {FILTERS.map((f) => {
              const cnt =
                f === 'All'
                  ? PROJECTS.length
                  : PROJECTS.filter((p) => p.categories.includes(f)).length;
              return (
                <button
                  key={f}
                  type="button"
                  className={`tab-btn ${filter === f ? 'active' : ''}`}
                  onClick={() => setFilter(f)}
                >
                  <span>{f}</span>
                  <sup>{cnt}</sup>
                </button>
              );
            })}
          </div>

          <div className="wk-grid">
            {items.map((p, idx) => (
              <article
                key={p.slug}
                className={`pg-card ${idx % 2 === 1 ? 'low' : ''}`}
                style={{ cursor: 'default' }}
              >
                <button
                  type="button"
                  className="pg-card-media"
                  style={{ width: '100%', cursor: 'pointer' }}
                  onClick={() => navigate(`/work/${p.slug}`)}
                  aria-label={`Open ${p.title} case study`}
                >
                  <ProjectMockup slug={p.slug} />
                </button>
                <div className="pg-card-meta">
                  <div>
                    <h3>{p.title}</h3>
                    <p>{p.subtitle}</p>
                  </div>
                  <span
                    className="mono"
                    style={{
                      color: 'var(--signal)',
                      fontSize: '0.82rem',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {p.yearLabel}
                  </span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <Link to={`/work/${p.slug}`} className="pill pill-signal">
                    Read Case Study →
                  </Link>
                  {p.figmaUrl && (
                    <a
                      href={p.figmaUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="pill pill-line"
                    >
                      Figma ↗
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>
      <ContactFooter />
    </>
  );
};
