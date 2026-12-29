import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowUpRight, Lock } from 'lucide-react';
import { PROJECTS, Project } from '../data/portfolio';
import { useAppTransition } from '../context/TransitionContext';
import { GlyphText, RevealHeading } from './GlyphText';
import { ProjectMockup } from './ProjectMockups';

const SLICE_START = 0.12; // 0.00..0.12 = Search bar slides in & expands at center
const SLICE_END = 0.98;
const SLICE_SPAN = (SLICE_END - SLICE_START) / PROJECTS.length;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export const WorksSection: React.FC = () => {
  const navigate = useNavigate();
  const { scrollTo } = useAppTransition();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const barWrapRef = useRef<HTMLDivElement | null>(null);
  const windowRef = useRef<HTMLDivElement | null>(null);
  const progBarRef = useRef<HTMLSpanElement | null>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isResultOpen, setIsResultOpen] = useState(false);
  const [manualQuery, setManualQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const prevIdxRef = useRef(-1);
  const prevTypedRef = useRef('');
  const prevTypingRef = useRef(false);
  const prevOpenRef = useRef(false);

  const manualMatches = useMemo(() => {
    const q = manualQuery.trim().toLowerCase();
    if (!q) return PROJECTS;
    return PROJECTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.shortTitle.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.subtitle.toLowerCase().includes(q)
    );
  }, [manualQuery]);

  // Smooth RAF-synced scroll progress driver (native sticky + GPU transforms = 60fps with Lenis!)
  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = requestAnimationFrame(update);
      const track = trackRef.current;
      const barWrap = barWrapRef.current;
      const winEl = windowRef.current;
      const progEl = progBarRef.current;
      if (!track || !barWrap || !winEl) return;

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const raw = clamp(-rect.top / scrollable, 0, 1);

      if (progEl) {
        progEl.style.transform = `scaleX(${raw.toFixed(4)})`;
      }

      // Phase 0: 0.00 -> SLICE_START (search bar smoothly expands right in the middle!)
      const isMobile = window.innerWidth <= 820;
      const enterT = easeOutCubic(clamp(raw / SLICE_START, 0, 1));
      const dockT = easeOutCubic(clamp((raw - (SLICE_START - 0.02)) / 0.08, 0, 1));

      // Center vertically before docking to top of browser window
      const midOffset = isMobile ? 110 : 185;
      const barY = (1 - dockT) * midOffset;
      const barScale = 0.84 + enterT * 0.16;
      const barOpacity = clamp(0.35 + enterT * 0.65, 0, 1);

      barWrap.style.transform = `translate3d(0, ${barY.toFixed(1)}px, 0) scale(${barScale.toFixed(4)})`;
      barWrap.style.opacity = barOpacity.toFixed(3);

      // Before first project opens
      if (raw < SLICE_START) {
        winEl.style.opacity = '0';
        winEl.style.transform = 'translate3d(0, 36px, 0) scale(0.95)';
        winEl.style.pointerEvents = 'none';
        if (prevTypedRef.current !== '') {
          prevTypedRef.current = '';
          setTypedText('');
        }
        if (prevTypingRef.current !== false) {
          prevTypingRef.current = false;
          setIsTyping(false);
        }
        if (prevOpenRef.current !== false) {
          prevOpenRef.current = false;
          setIsResultOpen(false);
        }
        return;
      }

      // Phase 1..5: Exact project slice
      const idx = clamp(Math.floor((raw - SLICE_START) / SLICE_SPAN), 0, PROJECTS.length - 1);
      const local = clamp(((raw - SLICE_START) - idx * SLICE_SPAN) / SLICE_SPAN, 0, 1);
      const project = PROJECTS[idx];

      if (idx !== prevIdxRef.current) {
        prevIdxRef.current = idx;
        setActiveIdx(idx);
      }

      // Auto-type the project name cleanly inside the search bar (zero truncation!)
      const fullQuery = `${project.shortTitle}  ·  ${project.yearLabel}`;
      const typeProg = clamp(local / 0.28, 0, 1);
      const chars = Math.round(typeProg * fullQuery.length);
      const nextTyped = fullQuery.slice(0, chars);
      const typingNow = typeProg > 0.02 && typeProg < 0.99;

      if (nextTyped !== prevTypedRef.current) {
        prevTypedRef.current = nextTyped;
        setTypedText(nextTyped);
      }
      if (typingNow !== prevTypingRef.current) {
        prevTypingRef.current = typingNow;
        setIsTyping(typingNow);
      }

      // Open project website/window smoothly right below the search bar (0.20 -> 0.88)
      const openIn = easeOutCubic(clamp((local - 0.18) / 0.2, 0, 1));
      const isLast = idx === PROJECTS.length - 1;
      const openOut = isLast ? 0 : easeOutCubic(clamp((local - 0.86) / 0.14, 0, 1));
      const vis = clamp(openIn * (1 - openOut), 0, 1);

      const yShift = (1 - openIn) * 32 - openOut * 22;
      const scaleVal = 0.945 + openIn * 0.055 - openOut * 0.028;

      winEl.style.opacity = vis.toFixed(3);
      winEl.style.transform = `translate3d(0, ${yShift.toFixed(1)}px, 0) scale(${scaleVal.toFixed(4)})`;
      winEl.style.pointerEvents = vis > 0.35 ? 'auto' : 'none';

      const openFlag = vis > 0.45;
      if (openFlag !== prevOpenRef.current) {
        prevOpenRef.current = openFlag;
        setIsResultOpen(openFlag);
      }
    };

    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, []);

  const jumpToProject = useCallback(
    (idx: number) => {
      const track = trackRef.current;
      if (!track) return;
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetProgress = SLICE_START + (idx + 0.5) * SLICE_SPAN;
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const destY = Math.round(trackTop + targetProgress * scrollable);
      scrollTo(destY);
      setSearchFocused(false);
      setManualQuery('');
    },
    [scrollTo]
  );

  const activeProject: Project = PROJECTS[activeIdx];
  const showingManual = searchFocused;

  return (
    <section id="work" className="sec works-sec wsb-sec x">
      <div className="wrap wsb-intro-head">
        <div className="sec-eyebrow">
          <span className="live-dot" />
          <span>03 · Selected Work</span>
        </div>
        <div className="sec-head wsb-head-row">
          <RevealHeading id="work-h">
            <GlyphText text="My works" />
          </RevealHeading>
          <p className="wsb-head-hint">
            Scroll down to search &amp; open each project one by one — or click any tab below.
          </p>
        </div>
      </div>

      {/* Tall native sticky scroll track for butter-smooth Search -> Open Project progression */}
      <div ref={trackRef} className="wsb-track" aria-label="Interactive scroll-driven project showcase">
        <div className="wsb-sticky">
          <div className="wrap wsb-stage">
            {/* Search Bar Browser Header */}
            <div ref={barWrapRef} className={`wsb-bar-wrap ${searchFocused ? 'focused' : ''}`}>
              <div className="wsb-bar">
                {/* Tiny browser traffic lights matching obsidian/lime theme */}
                <div className="wsb-dots" aria-hidden="true">
                  <span className="d-lime" />
                  <span />
                  <span />
                </div>

                <div className="wsb-input-area">
                  <Search size={16} className="wsb-ico" aria-hidden="true" />
                  {showingManual ? (
                    <input
                      type="text"
                      className="wsb-real-input"
                      value={manualQuery}
                      onChange={(e) => setManualQuery(e.target.value)}
                      onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                      placeholder="Type a project name (SoundSync, StoreLens, Juice...)"
                      aria-label="Search portfolio projects"
                      autoFocus
                    />
                  ) : (
                    <button
                      type="button"
                      className="wsb-auto-display"
                      onClick={() => {
                        setManualQuery('');
                        setSearchFocused(true);
                      }}
                      aria-label="Click to search projects manually"
                    >
                      {typedText ? (
                        <>
                          <span className="wsb-url-prefix">
                            <Lock size={11} aria-hidden="true" />
                            ramchandu.design/work/
                          </span>
                          <span className="wsb-typed">{typedText}</span>
                        </>
                      ) : (
                        <span className="wsb-placeholder">Search my work…</span>
                      )}
                      <span
                        className={`wsb-caret ${isTyping ? 'typing' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>

                <span className={`wsb-status-pill ${isResultOpen ? 'open' : ''}`}>
                  {isTyping
                    ? 'Searching…'
                    : isResultOpen
                      ? `${activeProject.index} / 0${PROJECTS.length} Open`
                      : 'Scroll ↓'}
                </span>
              </div>

              {/* Manual search dropdown when user clicks inside search bar */}
              {searchFocused && (
                <div className="wsb-dropdown" role="listbox" aria-label="Matching projects">
                  {manualMatches.length === 0 ? (
                    <div className="wsb-drop-empty">No matching project found.</div>
                  ) : (
                    manualMatches.map((p) => {
                      const pIdx = PROJECTS.findIndex((x) => x.slug === p.slug);
                      return (
                        <button
                          key={p.slug}
                          type="button"
                          className="wsb-drop-item"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            jumpToProject(pIdx);
                          }}
                        >
                          <span className="wsb-drop-idx">{p.index}</span>
                          <span className="wsb-drop-title">{p.title}</span>
                          <span className="wsb-drop-sub">{p.subtitle}</span>
                          <ArrowUpRight size={14} className="wsb-drop-arr" />
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Opened Project Website / Case Study Window */}
            <div ref={windowRef} className="wsb-window">
              <div className="wsb-win-chrome">
                <span className="wsb-win-route mono">
                  ramchandu.design/work/{activeProject.slug}
                </span>
                <div className="wsb-win-badges">
                  {activeProject.isLiveFigma && (
                    <span className="wsb-live-badge">
                      <span className="live-dot" />
                      Live Figma
                    </span>
                  )}
                  <span className="mono wsb-win-year">{activeProject.yearLabel}</span>
                </div>
              </div>

              <div className="wsb-win-body">
                {/* Left: Crisp Live Visual Preview */}
                <button
                  type="button"
                  className="wsb-preview"
                  onClick={() => navigate(`/work/${activeProject.slug}`)}
                  aria-label={`Open ${activeProject.title} case study`}
                >
                  <ProjectMockup slug={activeProject.slug} />
                  <span className="wsb-preview-hint">Click to view case study ↗</span>
                </button>

                {/* Right: Project Story, Impact KPIs & CTAs */}
                <div className="wsb-info">
                  <div className="wsb-tags">
                    {activeProject.tags.slice(0, 3).map((t) => (
                      <span key={t} className="lx-tag">
                        {t}
                      </span>
                    ))}
                  </div>

                  <h3 className="wsb-title">{activeProject.title}</h3>
                  <p className="wsb-subtitle">{activeProject.subtitle}</p>
                  <p className="wsb-summary">{activeProject.summary}</p>

                  <div className="wsb-stats">
                    {activeProject.caseStudy.impactStats.slice(0, 2).map((st) => (
                      <div key={st.label} className="wsb-stat">
                        <strong>{st.value}</strong>
                        <span>{st.label}</span>
                      </div>
                    ))}
                  </div>

                  <div className="wsb-actions">
                    <Link
                      to={`/work/${activeProject.slug}`}
                      className="pill pill-signal"
                    >
                      Case Study →
                    </Link>
                    {activeProject.figmaUrl && (
                      <a
                        href={activeProject.figmaUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="pill pill-line"
                      >
                        Figma ↗
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Quick-Jump Tabs + Electric Lime Scroll Progress Rail */}
            <div className="wsb-footer-rail">
              <div className="wsb-tabs" role="tablist" aria-label="Jump to project">
                {PROJECTS.map((p, i) => (
                  <button
                    key={p.slug}
                    type="button"
                    role="tab"
                    aria-selected={activeIdx === i}
                    className={`wsb-tab ${activeIdx === i ? 'active' : ''}`}
                    onClick={() => jumpToProject(i)}
                  >
                    <span className="mono">{p.index}</span>
                    <span className="wsb-tab-name">{p.shortTitle}</span>
                  </button>
                ))}
              </div>
              <div className="wsb-progress" aria-hidden="true">
                <span ref={progBarRef} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Archive Link */}
      <div className="wrap works-foot">
        <Link to="/work" className="pill pill-lg pill-solid">
          <span>See every project</span>
          <span className="pill-arrow slide-r">→</span>
        </Link>
        <span className="legend">
          <span className="live-dot" />
          <span>Scroll through search browser or open any project directly</span>
        </span>
      </div>
    </section>
  );
};
