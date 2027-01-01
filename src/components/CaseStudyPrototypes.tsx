'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Monitor,
  Smartphone,
} from 'lucide-react';

// =========================================================================
// 1. JUICY — Live 3-Step Mobile Ordering Prototype (/work/juice-ordering-app)
// =========================================================================
const JUICES = [
  {
    id: 'berry',
    name: 'Berry Smoothie',
    base: 149,
    kcal: '140 kcal',
    accent: '#e91e7c',
    img: '/images/projects/juicy-berry-photo.jpg',
    desc: 'Wild strawberries, blueberries, coconut water & fresh mint.',
  },
  {
    id: 'guava',
    name: 'Guava Fresh',
    base: 129,
    kcal: '110 kcal',
    accent: '#8cc210',
    img: '/images/projects/juicy-guava-photo.jpg',
    desc: 'Cold-pressed pink guava with a crisp lime finish.',
  },
  {
    id: 'mango',
    name: 'Mango Glow',
    base: 159,
    kcal: '165 kcal',
    accent: '#f59e0b',
    img: '/images/projects/juicy-mango-photo.jpg',
    desc: 'Alphonso mango puree, turmeric pinch & chilled orange.',
  },
  {
    id: 'coffee',
    name: 'Iced Coffee',
    base: 139,
    kcal: '95 kcal',
    accent: '#a67b5b',
    img: '/images/projects/juicy-coffee-photo.jpg',
    desc: 'Slow-steeped Chikmagalur cold brew with oat milk.',
  },
];

const SIZES = [
  { id: 'S', label: 'S · 250ml', delta: -20 },
  { id: 'M', label: 'M · 350ml', delta: 0 },
  { id: 'L', label: 'L · 500ml', delta: 40 },
];

export const JuicePrototype: React.FC = () => {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [juiceId, setJuiceId] = useState('berry');
  const [sizeId, setSizeId] = useState('M');
  const [sweet, setSweet] = useState('50% Light');
  const [chia, setChia] = useState(true);
  const [qty, setQty] = useState(1);

  const juice = JUICES.find((j) => j.id === juiceId) ?? JUICES[0];
  const size = SIZES.find((s) => s.id === sizeId) ?? SIZES[1];
  const total = (juice.base + size.delta + (chia ? 25 : 0)) * qty;

  return (
    <div className="sl-proto-wrap ju-proto-bg">
      <div className="sl-proto-info">
        <span className="mono sl-proto-eyebrow" style={{ color: 'var(--signal)' }}>
          Interactive 3-Step Ordering Flow
        </span>
        <h3>Test JUICY: 7 Taps → 3 Steps</h3>
        <p>
          Pick a cold-pressed bottle, customize sweetness &amp; size inside one unified sheet, and
          confirm via instant UPI pickup — no redundant modals.
        </p>

        <div className="sl-proto-steps" role="tablist" aria-label="Juice prototype steps">
          {['01 Browse', '02 Customize', '03 Confirm'].map((lbl, idx) => (
            <button
              key={lbl}
              type="button"
              role="tab"
              aria-selected={step === idx}
              className={`sl-step-pill ${step === idx ? 'active ju' : idx < step ? 'done' : ''}`}
              onClick={() => setStep(idx as 0 | 1 | 2)}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="sl-proto-nav">
          <button
            type="button"
            className="pill pill-line"
            onClick={() => setStep((s) => (s > 0 ? ((s - 1) as 0 | 1 | 2) : 0))}
            disabled={step === 0}
          >
            <ArrowLeft size={14} /> Prev
          </button>
          <button
            type="button"
            className="pill pill-signal"
            onClick={() => setStep((s) => (s >= 2 ? 0 : ((s + 1) as 0 | 1 | 2)))}
          >
            {step >= 2 ? 'Order Again ↺' : 'Next Step'} <ArrowRight size={14} />
          </button>
        </div>
      </div>

      <div className="sl-phone">
        <div className="sl-screen ju-screen">
          <div className="sl-sbar">
            <span>9:41</span>
            <span className="sl-island" />
            <span>5G</span>
          </div>

          {step === 0 && (
            <div className="sl-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 16 }}>JUICY</strong>
                <span className="mono" style={{ fontSize: 10, color: '#3f5700', fontWeight: 700 }}>
                  STEP 1 / 3
                </span>
              </div>
              <div className="ju-grid">
                {JUICES.map((j) => (
                  <button
                    key={j.id}
                    type="button"
                    className={`ju-card ${juiceId === j.id ? 'sel' : ''}`}
                    style={{ borderColor: juiceId === j.id ? j.accent : undefined }}
                    onClick={() => {
                      setJuiceId(j.id);
                      setStep(1);
                    }}
                  >
                    <img src={j.img} alt={j.name} />
                    <strong>{j.name}</strong>
                    <small>₹{j.base} · {j.kcal}</small>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="sl-body">
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <img src={juice.img} alt={juice.name} className="ju-mini-img" />
                <div>
                  <span className="mono" style={{ fontSize: 9, color: juice.accent, fontWeight: 700 }}>
                    STEP 2 / 3 · CUSTOMIZE
                  </span>
                  <h4 style={{ fontSize: 16 }}>{juice.name}</h4>
                  <small style={{ fontSize: 10, color: '#64748b' }}>{juice.desc}</small>
                </div>
              </div>

              <div>
                <span className="ju-lbl">Size</span>
                <div className="ju-chips">
                  {SIZES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`ju-chip ${sizeId === s.id ? 'on' : ''}`}
                      onClick={() => setSizeId(s.id)}
                    >
                      {s.id}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="ju-lbl">Sweetness</span>
                <div className="ju-chips">
                  {['0% Pure', '50% Light', '100%'].map((sw) => (
                    <button
                      key={sw}
                      type="button"
                      className={`ju-chip ${sweet === sw ? 'on' : ''}`}
                      onClick={() => setSweet(sw)}
                    >
                      {sw}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className={`ju-addon ${chia ? 'on' : ''}`}
                onClick={() => setChia((v) => !v)}
              >
                <span>Chia Seeds Boost</span>
                <b>{chia ? 'Added +₹25' : '+₹25'}</b>
              </button>

              <div className="ju-qty-row">
                <div className="ju-step">
                  <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                  <span>{qty}</span>
                  <button type="button" onClick={() => setQty((q) => Math.min(9, q + 1))}>+</button>
                </div>
                <button type="button" className="ju-cta" onClick={() => setStep(2)}>
                  Confirm · ₹{total} →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="sl-body">
              <span className="sl-kicker em">STEP 3 / 3 · ORDER CONFIRMED</span>
              <h4>Freshly pressing your order!</h4>
              <div className="ju-confirm-card">
                <img src={juice.img} alt={juice.name} />
                <div>
                  <strong>
                    {qty}× {juice.name} ({sizeId})
                  </strong>
                  <small>{sweet}{chia ? ' · Chia Boost' : ''}</small>
                  <b className="mono">Paid ₹{total} via UPI</b>
                </div>
              </div>
              <div className="sl-list">
                {[
                  ['Order received', 'Just now', true],
                  ['Cold-pressing fresh bottles', '~3 min', true],
                  ['Ready at Counter 02', 'Est. 12 min', false],
                ].map(([t, s, ok]) => (
                  <div key={t as string} className={`sl-sync-row ${ok ? '' : 'run'}`}>
                    <strong>{t as string}</strong>
                    <span className={ok ? 'ok' : ''}>{s as string}</span>
                  </div>
                ))}
              </div>
              <button type="button" className="ju-cta full" onClick={() => setStep(0)}>
                Start New Order ↺
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 2. HOME INTERIOR — Interactive 9-Page Wireframe Explorer
// =========================================================================
const WF_PAGES = [
  { id: 'home', name: 'Homepage', blocks: ['Hero Split Banner', '3-Col Value Props', 'Work Procedure Strip', 'Featured Projects Grid', 'Consultation CTA'] },
  { id: 'about', name: 'About Us', blocks: ['Studio Manifesto', 'Founder Story Split', '4-Member Team Grid', 'Press & Awards'] },
  { id: 'services', name: 'Our Services', blocks: ['Service Scope Intro', '3D Visualization Block', 'Space Planning Row', 'Material Board CTA'] },
  { id: 'projects', name: 'Projects', blocks: ['Filter Bar (Living/Office)', 'Case Study Cards ×6', 'Pagination Rail', 'Inquiry Footer'] },
  { id: 'gallery', name: 'Gallery', blocks: ['Masonry Photo Wall', 'Room Tag Filter', 'Lightbox Trigger'] },
  { id: 'faq', name: 'FAQ', blocks: ['Accordion Q&A List', 'Pricing Timeline Note', 'Contact Support Box'] },
  { id: 'blog', name: 'Blog', blocks: ['Featured Article Hero', '3-Col Journal Grid', 'Newsletter Input'] },
  { id: 'post', name: 'Single Post', blocks: ['Article Header & Meta', 'Long-Form Reading Column', 'Related Reads'] },
  { id: '404', name: 'Error 404', blocks: ['Centered 404 Status', 'Back to Homepage CTA', 'Popular Destinations'] },
];

export const InteriorWireframeExplorer: React.FC = () => {
  const [pageId, setPageId] = useState('home');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const active = WF_PAGES.find((p) => p.id === pageId) ?? WF_PAGES[0];

  return (
    <div className="wf-wrap">
      <div className="wf-head">
        <div>
          <span className="mono sl-proto-eyebrow" style={{ color: 'var(--signal)' }}>
            Interactive 9-Page Blueprint
          </span>
          <h3>Explore the wireframe architecture</h3>
        </div>
        <div className="wf-toggle" role="group" aria-label="Viewport mode">
          <button
            type="button"
            className={device === 'desktop' ? 'on' : ''}
            onClick={() => setDevice('desktop')}
          >
            <Monitor size={14} /> Desktop
          </button>
          <button
            type="button"
            className={device === 'mobile' ? 'on' : ''}
            onClick={() => setDevice('mobile')}
          >
            <Smartphone size={14} /> Mobile
          </button>
        </div>
      </div>

      <div className="wf-tabs" role="tablist" aria-label="Wireframe pages">
        {WF_PAGES.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={pageId === p.id}
            className={`sl-step-pill ${pageId === p.id ? 'active ju' : ''}`}
            onClick={() => setPageId(p.id)}
          >
            {String(idx + 1).padStart(2, '0')} {p.name}
          </button>
        ))}
      </div>

      <div className={`wf-canvas ${device}`}>
        <div className="wf-frame-bar mono">
          <span>HOMCO · {active.name.toUpperCase()}</span>
          <span>{device === 'desktop' ? '1440PX · 12-COL GRID' : '390PX · 4-COL GRID'}</span>
        </div>
        <div className="wf-blocks">
          {active.blocks.map((blk, i) => (
            <div
              key={blk}
              className={`wf-wire-row ${i === 0 ? 'hero' : i === active.blocks.length - 1 ? 'cta' : ''}`}
            >
              <span className="mono">0{i + 1}</span>
              <strong>{blk}</strong>
              <span className="wf-wire-bars" aria-hidden="true">
                <i />
                <i />
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 3. STUDENTNEST — Live Calm Browsing & Bookmark Prototype
// =========================================================================
const LISTINGS = [
  { id: 'oak', title: 'Oakwood Study Loft', meta: '6 min walk · Wi-Fi 300 Mbps', price: '₹6,800', tag: 'Quiet' },
  { id: 'north', title: 'North Courtyard Studio', meta: '8 min walk · Corner sunlit', price: '₹7,500', tag: 'Quiet' },
  { id: 'maple', title: 'Maple Student Suites', meta: '10 min walk · Meals + laundry', price: '₹5,400', tag: 'Budget' },
  { id: 'cedar', title: 'Cedar Terrace Rooms', meta: '5 min walk · Library block', price: '₹6,200', tag: 'Budget' },
];

export const StudentNestPrototype: React.FC = () => {
  const [nav, setNav] = useState<'Explore' | 'Saved' | 'Campus' | 'Guides'>('Explore');
  const [tag, setTag] = useState<'All' | 'Quiet' | 'Budget'>('All');
  const [savedIds, setSavedIds] = useState<string[]>(['oak']);

  const toggleSave = (id: string) =>
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const visible =
    nav === 'Saved'
      ? LISTINGS.filter((l) => savedIds.includes(l.id))
      : tag === 'All'
        ? LISTINGS
        : LISTINGS.filter((l) => l.tag === tag);

  return (
    <div className="sn-wrap">
      <aside className="sn-side">
        <div className="sn-brand">
          Student<span>Nest</span>
        </div>
        {(['Explore', 'Saved', 'Campus', 'Guides'] as const).map((item) => (
          <button
            key={item}
            type="button"
            className={`sn-nav-btn ${nav === item ? 'on' : ''}`}
            onClick={() => setNav(item)}
          >
            <span>{item}</span>
            {item === 'Saved' && <em>{savedIds.length}</em>}
          </button>
        ))}
      </aside>

      <div className="sn-main">
        <div className="sn-top">
          <h4>{nav}</h4>
          {nav === 'Explore' && (
            <div className="sn-chips">
              {(['All', 'Quiet', 'Budget'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  className={tag === t ? 'on' : ''}
                  onClick={() => setTag(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>

        {nav === 'Campus' ? (
          <div className="sn-info-box">
            <strong>Campus Walk-Score Orientation</strong>
            <p>Every room shows exact minutes to the Main Library, Mess Hall, and Bus Stop — keeping students oriented without juggling map apps.</p>
          </div>
        ) : nav === 'Guides' ? (
          <div className="sn-info-box">
            <strong>Zero-Brokerage Move-In Checklist</strong>
            <p>Transparent deposit terms, power backup verification, quiet-hour policy, and direct student reviews summarized on one calm page.</p>
          </div>
        ) : visible.length === 0 ? (
          <div className="sn-info-box">
            <strong>No saved listings yet</strong>
            <p>Switch to Explore and tap any bookmark icon to shortlist rooms here.</p>
          </div>
        ) : (
          <div className="sn-grid">
            {visible.map((l) => {
              const saved = savedIds.includes(l.id);
              return (
                <div key={l.id} className="sn-card">
                  <div className="sn-card-h">
                    <span className="mono">{l.tag.toUpperCase()}</span>
                    <button
                      type="button"
                      className={`sn-bm ${saved ? 'on' : ''}`}
                      onClick={() => toggleSave(l.id)}
                      aria-label={saved ? `Remove ${l.title} from saved` : `Save ${l.title}`}
                    >
                      {saved ? <Check size={12} /> : <Bookmark size={12} />}
                      <span>{saved ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>
                  <strong>{l.title}</strong>
                  <small>{l.meta}</small>
                  <b>{l.price} / mo</b>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
