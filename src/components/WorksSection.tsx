'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Search } from 'lucide-react';
import { PROJECTS, Project } from '@/data/portfolio';
import { useAppTransition } from '@/context/TransitionContext';
import { GlyphText, RevealHeading } from './GlyphText';
import { ThreeBookShowcase } from './ThreeBookShowcase';
import { ProjectMockup } from './ProjectMockups';

// Keep 03.1 Case Studies strictly focused on the 5 UI/UX Figma projects
const CASE_STUDIES = PROJECTS.filter((p) => p.slug !== 'chromatic-editions');

const SLICE_START = 0.08;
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

  // Smooth damped scroll-driven showcase driver (zero jitter, zero fake chrome noise)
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

      smoothRawRef.current += (targetRaw - smoothRawRef.current) * 0.14;
      const raw = smoothRawRef.current;

      const isMobile = window.innerWidth <= 820;
      const enterT = easeOutQuint(clamp(raw / SLICE_START, 0, 1));
      const dockT = easeInOutCubic(clamp((raw - (SLICE_START - 0.02)) / 0.08, 0, 1));

      const midOffset = isMobile ? 80 : 140;
      const barY = (1 - dockT) * midOffset;
      const barScale = 0.92 + enterT * 0.08;
      const barOpacity = clamp(0.55 + enterT * 0.45, 0, 1);

      barWrap.style.transform = `translate3d(0, ${barY.toFixed(2)}px, 0) scale(${barScale.toFixed(4)})`;
      barWrap.style.opacity = barOpacity.toFixed(3);

      if (raw < SLICE_START) {
        winEl.style.opacity = '0';
        winEl.style.filter = 'blur(6px)';
        winEl.style.transform = 'translate3d(0, 26px, 0) scale(0.97)';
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

      const idx = clamp(Math.floor((raw - SLICE_START) / SLICE_SPAN), 0, CASE_STUDIES.length - 1);
      const local = clamp((raw - SLICE_START - idx * SLICE_SPAN) / SLICE_SPAN, 0, 1);
      const project = CASE_STUDIES[idx];

      if (idx !== prevIdxRef.current) {
        prevIdxRef.current = idx;
        setActiveIdx(idx);
      }

      const fullQuery = project.title;
      const typeProg = easeInOutCubic(clamp(local / 0.25, 0, 1));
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

      const openIn = easeOutQuint(clamp((local - 0.12) / 0.22, 0, 1));
      const isLast = idx === CASE_STUDIES.length - 1;
      const openOut = isLast ? 0 : easeInOutCubic(clamp((local - 0.85) / 0.15, 0, 1));
      const vis = clamp(openIn * (1 - openOut), 0, 1);

      const yShift = (1 - openIn) * 20 - openOut * 16;
      const scaleVal = 0.97 + openIn * 0.03 - openOut * 0.015;
      const blurPx = (1 - vis) * 4;

      winEl.style.opacity = vis.toFixed(3);
      winEl.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
      winEl.style.transform = `translate3d(0, ${yShift.toFixed(2)}px, 0) scale(${scaleVal.toFixed(4)})`;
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
        </div>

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
            onClick={() => scrollTo('#work-books')}
          >
            <span className="mono">03.2</span>
            <span>Visual Artbooks (2 Books)</span>
          </button>
        </div>
      </div>

      {/* Sub-Section 03.1: Clean Minimal Obsidian Search Showcase */}
      <div id="work-cases" ref={trackRef} className="wsb-track" aria-label="Project showcase">
        <div className="wsb-sticky">
          <div className="wrap wsb-stage">
            {/* Sleek Minimal Spotlight Search Bar (dark obsidian editorial match) */}
            <div
              ref={barWrapRef}
              className={`wsb-bar-wrap ${searchFocused ? 'focused' : ''} ${isTyping ? 'searching' : ''}`}
            >
              <div className="wsb-bar">
                <Search size={15} className={`wsb-ico ${isTyping ? 'pulse' : ''}`} aria-hidden="true" />

                <div className="wsb-input-area">
                  {searchFocused ? (
                    <input
                      type="text"
                      className="wsb-real-input"
                      value={manualQuery}
                      onChange={(e) => setManualQuery(e.target.value)}
                      onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                      placeholder="Search project…"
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
                        <span className="wsb-typed">{typedText}</span>
                      ) : (
                        <span className="wsb-placeholder">Search projects…</span>
                      )}
                      <span
                        className={`wsb-caret ${isTyping ? 'typing' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>

                <span className={`wsb-status-pill ${isResultOpen ? 'open' : ''}`}>
                  {`${activeProject.index} / 0${CASE_STUDIES.length}`}
                </span>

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
                          <ArrowUpRight size={14} className="wsb-drop-arr" />
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Clean Airy Editorial Project Card (zero cluttered browser chrome/stat boxes) */}
            <div ref={windowRef} className="wsb-window">
              <div className="wsb-win-body">
                <button
                  type="button"
                  className="wsb-preview"
                  onClick={() => router.push(`/work/${activeProject.slug}`)}
                  aria-label={`Open ${activeProject.title} case study`}
                >
                  <ProjectMockup slug={activeProject.slug} />
                  <span className="wsb-preview-hint">View ↗</span>
                </button>

                <div className="wsb-info">
                  <div className="wsb-meta-line mono">
                    <span>{activeProject.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeProject.yearLabel}</span>
                    {activeProject.isLiveFigma && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="wsb-meta-live">Live Figma</span>
                      </>
                    )}
                  </div>

                  <h3 className="wsb-title">{activeProject.title}</h3>
                  <p className="wsb-subtitle">{activeProject.subtitle}</p>
                  <p className="wsb-summary">{activeProject.summary}</p>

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

            {/* Clean Minimal Tabs */}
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

      {/* Sub-Section 03.2: Interactive 3D Hardcover Artbooks */}
      <ThreeBookShowcase />

      <div className="wrap works-foot">
        <Link href="/work" className="pill pill-lg pill-solid">
          <span>See every project</span>
          <span className="pill-arrow slide-r">→</span>
        </Link>
      </div>
    </section>
  );
};
