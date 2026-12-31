'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, ArrowUpRight, Lock } from 'lucide-react';
import { CHROMATIC_POSTERS, ILLUSTRATIONS, PROJECTS, Project } from '@/data/portfolio';
import { useAppTransition } from '@/context/TransitionContext';
import { GlyphText, RevealHeading } from './GlyphText';
import { IllustrationsGallery } from './IllustrationsGallery';
import { ChromaticGallery } from './ChromaticGallery';
import { ProjectMockup } from './ProjectMockups';

// Keep 03.1 Case Studies strictly focused on the 5 UI/UX Figma projects
// (Chromatic Editions lives cleanly in its own dedicated 03.2 section below!)
const CASE_STUDIES = PROJECTS.filter((p) => p.slug !== 'chromatic-editions');

const SLICE_START = 0.1; // 0.00..0.10 = Search bar glides smoothly into focus at center
const SLICE_END = 0.98;
const SLICE_SPAN = (SLICE_END - SLICE_START) / CASE_STUDIES.length;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function easeOutQuint(t: number) {
  return 1 - Math.pow(1 - t, 5);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export const WorksSection: React.FC = () => {
  const router = useRouter();
  const { scrollTo } = useAppTransition();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const barWrapRef = useRef<HTMLDivElement | null>(null);
  const windowRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef({ rx: 0, ry: 0, trx: 0, try: 0 });
  const smoothRawRef = useRef(0);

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
    if (!q) return CASE_STUDIES;
    return CASE_STUDIES.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.shortTitle.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.subtitle.toLowerCase().includes(q)
    );
  }, [manualQuery]);

  // Liquid-smooth damped RAF driver + interactive subtle 3D mouse tilt
  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = requestAnimationFrame(update);
      const track = trackRef.current;
      const barWrap = barWrapRef.current;
      const winEl = windowRef.current;
      if (!track || !barWrap || !winEl) return;

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetRaw = clamp(-rect.top / scrollable, 0, 1);

      // Exponential smoothing kills wheel/trackpad jitter completely!
      smoothRawRef.current += (targetRaw - smoothRawRef.current) * 0.13;
      const raw = smoothRawRef.current;

      // Smooth 3D card tilt interpolation
      const tilt = tiltRef.current;
      tilt.rx += (tilt.trx - tilt.rx) * 0.1;
      tilt.ry += (tilt.try - tilt.ry) * 0.1;

      const isMobile = window.innerWidth <= 820;
      const enterT = easeOutQuint(clamp(raw / SLICE_START, 0, 1));
      const dockT = easeInOutCubic(clamp((raw - (SLICE_START - 0.03)) / 0.09, 0, 1));

      const midOffset = isMobile ? 96 : 168;
      const barY = (1 - dockT) * midOffset;
      const barScale = 0.88 + enterT * 0.12;
      const barOpacity = clamp(0.45 + enterT * 0.55, 0, 1);

      barWrap.style.transform = `translate3d(0, ${barY.toFixed(2)}px, 0) scale(${barScale.toFixed(4)})`;
      barWrap.style.opacity = barOpacity.toFixed(3);

      // Entry phase before first project opens
      if (raw < SLICE_START) {
        winEl.style.opacity = '0';
        winEl.style.filter = 'blur(8px)';
        winEl.style.transform = 'translate3d(0, 34px, 0) scale(0.95)';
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

      // 5 smooth Figma case study slices
      const idx = clamp(Math.floor((raw - SLICE_START) / SLICE_SPAN), 0, CASE_STUDIES.length - 1);
      const local = clamp((raw - SLICE_START - idx * SLICE_SPAN) / SLICE_SPAN, 0, 1);
      const project = CASE_STUDIES[idx];

      if (idx !== prevIdxRef.current) {
        prevIdxRef.current = idx;
        setActiveIdx(idx);
      }

      // Smooth character-by-character auto search typing
      const fullQuery = `${project.shortTitle}  ·  ${project.yearLabel}`;
      const typeProg = easeInOutCubic(clamp(local / 0.28, 0, 1));
      const chars = Math.round(typeProg * fullQuery.length);
      const nextTyped = fullQuery.slice(0, chars);
      const typingNow = typeProg > 0.02 && typeProg < 0.98;

      if (nextTyped !== prevTypedRef.current) {
        prevTypedRef.current = nextTyped;
        setTypedText(nextTyped);
      }
      if (typingNow !== prevTypingRef.current) {
        prevTypingRef.current = typingNow;
        setIsTyping(typingNow);
      }

      // Liquid open-in + blur-focus + smooth exit-out transitions!
      const openIn = easeOutQuint(clamp((local - 0.14) / 0.24, 0, 1));
      const isLast = idx === CASE_STUDIES.length - 1;
      const openOut = isLast ? 0 : easeInOutCubic(clamp((local - 0.84) / 0.16, 0, 1));
      const vis = clamp(openIn * (1 - openOut), 0, 1);

      const yShift = (1 - openIn) * 26 - openOut * 20;
      const scaleVal = 0.955 + openIn * 0.045 - openOut * 0.025;
      const blurPx = (1 - vis) * 6;

      winEl.style.opacity = vis.toFixed(3);
      winEl.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
      winEl.style.transform = `perspective(1400px) translate3d(0, ${yShift.toFixed(2)}px, 0) scale(${scaleVal.toFixed(4)}) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`;
      winEl.style.pointerEvents = vis > 0.4 ? 'auto' : 'none';

      const openFlag = vis > 0.45;
      if (openFlag !== prevOpenRef.current) {
        prevOpenRef.current = openFlag;
        setIsResultOpen(openFlag);
      }
    };

    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleWindowMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
    const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
    tiltRef.current.try = nx * 4.2;
    tiltRef.current.trx = -ny * 3.2;
  };

  const handleWindowLeave = () => {
    tiltRef.current.trx = 0;
    tiltRef.current.try = 0;
  };

  const jumpToProject = useCallback(
    (idx: number) => {
      const track = trackRef.current;
      if (!track) return;
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetProgress = SLICE_START + (idx + 0.52) * SLICE_SPAN;
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const destY = Math.round(trackTop + targetProgress * scrollable);
      scrollTo(destY);
      setSearchFocused(false);
      setManualQuery('');
    },
    [scrollTo]
  );

  const activeProject: Project = CASE_STUDIES[activeIdx] ?? CASE_STUDIES[0];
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
            Subdivided into Case Studies, Chromatic Editions, and Ink Portraits — scroll through
            each interactive stage below.
          </p>
        </div>

        {/* Clean Work Sub-Section Jump Bar */}
        <div className="work-subnav" role="navigation" aria-label="Work sub-sections">
          <button
            type="button"
            className="work-subpill active"
            onClick={() => scrollTo('#work-cases')}
          >
            <span className="mono">03.1</span>
            <span>Case Studies ({CASE_STUDIES.length})</span>
          </button>
          <button
            type="button"
            className="work-subpill"
            onClick={() => scrollTo('#work-chromatic')}
          >
            <span className="mono">03.2</span>
            <span>Chromatic Editions ({CHROMATIC_POSTERS.length})</span>
          </button>
          <button
            type="button"
            className="work-subpill"
            onClick={() => scrollTo('#work-ink')}
          >
            <span className="mono">03.3</span>
            <span>Ink Portraits ({ILLUSTRATIONS.length})</span>
          </button>
        </div>
      </div>

      {/* Sub-Section 03.1: Tall native sticky scroll track — zero pin-spacer flicker */}
      <div id="work-cases" ref={trackRef} className="wsb-track" aria-label="Interactive scroll-driven project showcase">
        <div className="wsb-sticky">
          <div className="wrap wsb-stage">
            {/* Spotlight Search Bar */}
            <div
              ref={barWrapRef}
              className={`wsb-bar-wrap ${searchFocused ? 'focused' : ''} ${isTyping ? 'searching' : ''}`}
            >
              <div className="wsb-bar">
                <div className="wsb-dots" aria-hidden="true">
                  <span className="d-lime" />
                  <span />
                  <span />
                </div>

                <div className="wsb-input-area">
                  <Search size={16} className={`wsb-ico ${isTyping ? 'pulse' : ''}`} aria-hidden="true" />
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
                  {isTyping ? (
                    <span className="wsb-pill-inner">
                      Searching…
                    </span>
                  ) : isResultOpen ? (
                    `${activeProject.index} / 0${CASE_STUDIES.length}`
                  ) : (
                    'Scroll ↓'
                  )}
                </span>

                {/* Subtle shimmer ONLY inside the search pill while auto-searching (no bottom page bar!) */}
                <span className="wsb-bar-shimmer" aria-hidden="true" />
              </div>

              {searchFocused && (
                <div className="wsb-dropdown" role="listbox" aria-label="Matching projects">
                  {manualMatches.length === 0 ? (
                    <div className="wsb-drop-empty">No matching project found.</div>
                  ) : (
                    manualMatches.map((p) => {
                      const pIdx = CASE_STUDIES.findIndex((x) => x.slug === p.slug);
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

            {/* Interactive 3D-Tilt Project Browser Window */}
            <div
              ref={windowRef}
              className="wsb-window"
              onPointerMove={handleWindowMove}
              onPointerLeave={handleWindowLeave}
            >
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
                <button
                  type="button"
                  className="wsb-preview"
                  onClick={() => router.push(`/work/${activeProject.slug}`)}
                  aria-label={`Open ${activeProject.title} case study`}
                >
                  <ProjectMockup slug={activeProject.slug} />
                  <span className="wsb-preview-hint">Open case study ↗</span>
                </button>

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
                      href={`/work/${activeProject.slug}`}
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

            {/* Clean Quick-Jump Tabs (bottom percentage/progress bar completely removed!) */}
            <div className="wsb-tabs" role="tablist" aria-label="Jump to project">
              {CASE_STUDIES.map((p, i) => (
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
          </div>
        </div>
      </div>

      {/* Sub-Section 03.2: Chromatic Editions (21 Full-Color Posters, Wallpapers & Prints) — Three.js 3D Curved Stage */}
      <ChromaticGallery />

      {/* Sub-Section 03.3: Ink Portraits (7 B&W Ink Busts) — Three.js 3D Curved Stage */}
      <IllustrationsGallery />

      <div className="wrap works-foot">
        <Link href="/work" className="pill pill-lg pill-solid">
          <span>See every project</span>
          <span className="pill-arrow slide-r">→</span>
        </Link>
        <span className="legend">
          <span className="live-dot" />
          <span>Interactive search browser · click any tab or open case study</span>
        </span>
      </div>
    </section>
  );
};
