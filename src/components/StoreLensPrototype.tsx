'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  Home,
  Lock,
  Settings,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

type GoalId = 'revenue' | 'repeat' | 'aov';

const GOALS: {
  id: GoalId;
  title: string;
  desc: string;
  insightHead: string;
  insightBody: string;
  statLabel: string;
  statVal: string;
  statDelta: string;
}[] = [
  {
    id: 'revenue',
    title: 'Grow Revenue',
    desc: 'Spot high-margin winners & top buyer segments',
    insightHead: '18% of revenue comes from just 6% of buyers',
    insightBody: 'Launch a VIP loyalty reward to retain your top repeat cohort.',
    statLabel: 'TOTAL REVENUE (30D)',
    statVal: '$48,210',
    statDelta: '↑ 12.4%',
  },
  {
    id: 'repeat',
    title: 'Boost Repeat Rate',
    desc: 'Turn one-time shoppers into loyal regulars',
    insightHead: '34% of buyers reorder within 28 days',
    insightBody: 'Send a gentle restock reminder on day 24 to lift retention.',
    statLabel: 'REPEAT PURCHASE RATE',
    statVal: '23.0%',
    statDelta: '↑ 3.1%',
  },
  {
    id: 'aov',
    title: 'Lift Avg Order Value',
    desc: 'Identify smart product bundles & free-ship tiers',
    insightHead: 'Bundles lift checkout size by $14.80 on average',
    insightBody: 'Test a $75 free-shipping bar on your top 3 landing pages.',
    statLabel: 'AVG ORDER VALUE',
    statVal: '$64.20',
    statDelta: '↑ +$14.80 target',
  },
];

const STEP_LABELS = [
  '01 Welcome',
  '02 Permissions',
  '03 Live Sync',
  '04 Pick Goal',
  '05 First Insight',
  '06 Dashboard',
];

export const StoreLensPrototype: React.FC = () => {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<GoalId>('revenue');
  const activeGoal = GOALS.find((g) => g.id === goal) ?? GOALS[0];

  return (
    <div className="sl-proto-wrap">
      <div className="sl-proto-info">
        <span className="mono sl-proto-eyebrow">Interactive 6-Screen Flow</span>
        <h3>Click through the StoreLens prototype live</h3>
        <p>
          Try the redesigned Shopify first-session flow end-to-end: transparent read-only
          permissions, visible sync progress, 2-tap goal selection, and a dynamically personalized
          dashboard insight.
        </p>

        <div className="sl-proto-steps" role="tablist" aria-label="Prototype screens">
          {STEP_LABELS.map((lbl, idx) => (
            <button
              key={lbl}
              type="button"
              role="tab"
              aria-selected={step === idx}
              className={`sl-step-pill ${step === idx ? 'active' : idx < step ? 'done' : ''}`}
              onClick={() => setStep(idx)}
            >
              <span>{lbl}</span>
            </button>
          ))}
        </div>

        <div className="sl-proto-nav">
          <button
            type="button"
            className="pill pill-line"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            <ArrowLeft size={14} /> Prev Screen
          </button>
          <button
            type="button"
            className="pill pill-signal"
            onClick={() => setStep((s) => (s >= 5 ? 0 : s + 1))}
          >
            {step >= 5 ? 'Restart Flow ↺' : 'Next Screen'} <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Live Interactive iPhone Preview */}
      <div className="sl-phone">
        <div className="sl-screen">
          <div className="sl-sbar">
            <span>9:41</span>
            <span className="sl-island" />
            <span>5G</span>
          </div>

          {step < 5 && (
            <div className="sl-dots" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((d) => (
                <i key={d} className={d === step ? 'on' : d < step ? 'done' : ''} />
              ))}
            </div>
          )}

          {step === 0 && (
            <div className="sl-body">
              <div className="sl-brand">
                <span className="sl-logo">S</span>
                <strong>StoreLens</strong>
              </div>
              <h4>Turn store data into clear growth moves.</h4>
              <p>Connect your Shopify store and unlock personalized revenue insights in under 3 minutes.</p>
              <div className="sl-preview-card">
                <div className="sl-pc-top">
                  <span>SAMPLE STORE</span>
                  <b>↑ 12.4%</b>
                </div>
                <div className="sl-pc-val">$48,210</div>
                <div className="sl-mini-bars">
                  {[26, 40, 32, 58, 46, 72, 95].map((h, i) => (
                    <span key={i} className={i === 6 ? 'hi' : ''} style={{ height: `${h}%` }} />
                  ))}
                </div>
              </div>
              <button type="button" className="sl-btn-p" onClick={() => setStep(1)}>
                Connect Shopify Store →
              </button>
            </div>
          )}

          {step === 1 && (
            <div className="sl-body">
              <span className="sl-kicker">STEP 2 · TRANSPARENT OAUTH</span>
              <h4>Exactly what we access</h4>
              <p>Read-only permissions only — you stay in full control.</p>
              <div className="sl-list">
                {[
                  ['Orders & Revenue', 'Calculate sales, AOV & trends'],
                  ['Products & Stock', 'Highlight bestsellers & alerts'],
                  ['Anonymized Cohorts', 'Track repeat rate & LTV'],
                ].map(([t, s]) => (
                  <div key={t} className="sl-check-row">
                    <span className="sl-ck">
                      <Check size={12} />
                    </span>
                    <div>
                      <strong>{t}</strong>
                      <small>{s}</small>
                    </div>
                  </div>
                ))}
              </div>
              <div className="sl-safe">
                <Lock size={13} /> We never edit prices, refund orders, or touch payouts.
              </div>
              <button type="button" className="sl-btn-p" onClick={() => setStep(2)}>
                Approve Read-Only Access →
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="sl-body">
              <span className="sl-kicker em">STEP 3 · LIVE SYNC STATUS</span>
              <h4>Syncing your store…</h4>
              <p>No blank spinner — real progress while we fetch 90 days of history.</p>
              <div className="sl-progress">
                <i style={{ width: '78%' }} />
              </div>
              <div className="sl-sync-meta">
                <span>78% complete</span>
                <span>~12 sec left</span>
              </div>
              <div className="sl-list">
                {[
                  ['Store credentials', 'Done', true],
                  ['2,418 orders fetched', 'Done', true],
                  ['Cohort & LTV model', 'Running', false],
                ].map(([label, st, ok]) => (
                  <div key={label as string} className={`sl-sync-row ${ok ? '' : 'run'}`}>
                    <strong>{label as string}</strong>
                    <span className={ok ? 'ok' : ''}>{st as string}</span>
                  </div>
                ))}
              </div>
              <button type="button" className="sl-btn-p" onClick={() => setStep(3)}>
                Choose Goal While Syncing →
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="sl-body">
              <span className="sl-kicker">STEP 4 · PERSONALIZE</span>
              <h4>What matters most first?</h4>
              <p>Tap one goal to shape your opening dashboard insight.</p>
              <div className="sl-list">
                {GOALS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`sl-goal-opt ${goal === g.id ? 'sel' : ''}`}
                    onClick={() => setGoal(g.id)}
                  >
                    <div>
                      <strong>{g.title}</strong>
                      <small>{g.desc}</small>
                    </div>
                    <i className={goal === g.id ? 'on' : ''} />
                  </button>
                ))}
              </div>
              <button type="button" className="sl-btn-p" onClick={() => setStep(4)}>
                Reveal My First Insight →
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="sl-body">
              <span className="sl-kicker em">STEP 5 · AHA MOMENT</span>
              <h4>You&apos;re all set, Alex!</h4>
              <div className="sl-hero-insight">
                <div className="sl-hi-top">
                  <Sparkles size={13} />
                  <span>GOAL: {activeGoal.title.toUpperCase()}</span>
                </div>
                <strong>{activeGoal.insightHead}</strong>
                <p>{activeGoal.insightBody}</p>
              </div>
              <div className="sl-metric-box">
                <small>{activeGoal.statLabel}</small>
                <div>
                  <strong>{activeGoal.statVal}</strong>
                  <span>{activeGoal.statDelta}</span>
                </div>
              </div>
              <button type="button" className="sl-btn-p" onClick={() => setStep(5)}>
                Open Full Dashboard →
              </button>
            </div>
          )}

          {step === 5 && (
            <div className="sl-body sl-dash">
              <div className="sl-dash-top">
                <strong>StoreLens</strong>
                <span className="sl-avatar">AL</span>
              </div>
              <h4>Good morning, Alex</h4>
              <div className="sl-hero-insight compact">
                <div className="sl-hi-top">
                  <TrendingUp size={12} />
                  <span>{activeGoal.statLabel}</span>
                </div>
                <div className="sl-dash-val">
                  <strong>{activeGoal.statVal}</strong>
                  <span>{activeGoal.statDelta}</span>
                </div>
              </div>
              <div className="sl-2col">
                <div className="sl-mini-m">
                  <small>Repeat rate</small>
                  <strong>23%</strong>
                  <span>↑ 3.1%</span>
                </div>
                <div className="sl-mini-m">
                  <small>Avg order</small>
                  <strong>$64.20</strong>
                  <span className="dn">↓ 1.2%</span>
                </div>
              </div>
              <div className="sl-safe" style={{ fontSize: '10.5px' }}>
                {activeGoal.insightHead}
              </div>
              <div className="sl-tabnav">
                <span className="on">
                  <Home size={13} />
                  Home
                </span>
                <span>
                  <BarChart3 size={13} />
                  Reports
                </span>
                <span>
                  <ShoppingBag size={13} />
                  Orders
                </span>
                <span>
                  <Settings size={13} />
                  Settings
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
