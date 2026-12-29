import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ContactFooter } from '../components/ContactFooter';
import { Glyph } from '../components/Glyphs';
import { PROFILE } from '../data/portfolio';
import { useSeo } from '../hooks/useSeo';

const REASONS = [
  'UI/UX Internship role',
  'Full-time UI/UX Designer role',
  'Freelance product redesign',
  'Design system & Figma handoff',
  'Something else',
];

const TIMELINES = ['Immediately', 'Within 1 month', 'Within 2–3 months', 'Flexible / exploring'];

export const InquirePage: React.FC = () => {
  useSeo({
    title: 'Contact & Hire Ram Chandu — UI/UX Designer',
    description:
      'Reach out to Mudedla Parsi Ram Chandu for UI/UX internships, full-time designer roles, freelance product redesigns, or Figma design systems.',
    path: '/inquire',
  });
  const [step, setStep] = useState(1);
  const [reason, setReason] = useState(REASONS[0]);
  const [timeline, setTimeline] = useState(TIMELINES[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`[Portfolio] ${reason} — ${name || 'New Inquiry'}`);
    const body = encodeURIComponent(
      `Hi Ram Chandu,\n\nReason: ${reason}\nTimeline: ${timeline}\nName: ${name}\nEmail: ${email}\n\nDetails:\n${message}`
    );
    setSubmitted(true);
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
  };

  return (
    <>
      <main className="page-shell">
        <div className="wrap">
          <div className="iw-wrap">
            <div className="iw-meta">
              <span>Step {step} of 4 · {['Reason', 'Timeline', 'Details', 'Review'][step - 1]}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span className="live-dot" />
                Reply within 24 hours
              </span>
            </div>

            <div className="iw-bar">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className={`iw-seg ${n <= step ? 'done' : ''}`} />
              ))}
            </div>

            {submitted ? (
              <div className="lx-card">
                <span className="lx-badge">
                  <span className="live-dot" />
                  Draft opened in your mail client
                </span>
                <h1 className="iw-title" style={{ marginTop: 12 }}>
                  Thank you, {name || 'friend'}!
                </h1>
                <p style={{ color: 'var(--muted)', fontSize: '1.08rem', lineHeight: 1.6 }}>
                  If your email app didn&apos;t open automatically, reach out directly at{' '}
                  <a href={`mailto:${PROFILE.email}`} style={{ color: 'var(--signal)' }}>
                    {PROFILE.email}
                  </a>{' '}
                  or call <a href={PROFILE.phoneHref} style={{ color: 'var(--fg)' }}>{PROFILE.phone}</a>.
                </p>
                <div className="iw-nav">
                  <Link to="/" className="pill pill-lg pill-signal">
                    ← Back home
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {step === 1 && (
                  <>
                    <h1 className="iw-title">What are you reaching out about?</h1>
                    <div className="iw-opts">
                      {REASONS.map((r) => (
                        <button
                          key={r}
                          type="button"
                          className={`iw-opt ${reason === r ? 'selected' : ''}`}
                          onClick={() => {
                            setReason(r);
                            setStep(2);
                          }}
                        >
                          <span>{r}</span>
                          <Glyph name="spark" className="gl" />
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <h1 className="iw-title">What is your timeline?</h1>
                    <div className="iw-opts">
                      {TIMELINES.map((t) => (
                        <button
                          key={t}
                          type="button"
                          className={`iw-opt ${timeline === t ? 'selected' : ''}`}
                          onClick={() => {
                            setTimeline(t);
                            setStep(3);
                          }}
                        >
                          <span>{t}</span>
                          <span>→</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <h1 className="iw-title">Tell me a little about it</h1>
                    <div className="iw-field">
                      <label htmlFor="inq-name">Your name</label>
                      <input
                        id="inq-name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Jane Doe / Recruiting Team"
                      />
                    </div>
                    <div className="iw-field">
                      <label htmlFor="inq-email">Email address</label>
                      <input
                        id="inq-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                      />
                    </div>
                    <div className="iw-field">
                      <label htmlFor="inq-msg">Project or role notes</label>
                      <textarea
                        id="inq-msg"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share scope, links, or what success looks like..."
                      />
                    </div>
                  </>
                )}

                {step === 4 && (
                  <>
                    <h1 className="iw-title">Ready to send?</h1>
                    <div className="lx-card" style={{ marginBottom: 22 }}>
                      <p style={{ margin: 0, color: 'var(--muted)' }}>
                        <strong style={{ color: 'var(--fg)' }}>Reason:</strong> {reason}
                      </p>
                      <p style={{ margin: 0, color: 'var(--muted)' }}>
                        <strong style={{ color: 'var(--fg)' }}>Timeline:</strong> {timeline}
                      </p>
                      <p style={{ margin: 0, color: 'var(--muted)' }}>
                        <strong style={{ color: 'var(--fg)' }}>From:</strong> {name} ({email})
                      </p>
                      {message && (
                        <p style={{ margin: 0, color: 'var(--fg)', lineHeight: 1.55 }}>{message}</p>
                      )}
                    </div>
                  </>
                )}

                <div className="iw-nav">
                  {step > 1 ? (
                    <button
                      type="button"
                      className="pill pill-lg pill-line"
                      onClick={() => setStep((s) => s - 1)}
                    >
                      ← Back
                    </button>
                  ) : (
                    <Link to="/" className="pill pill-lg pill-line">
                      ← Home
                    </Link>
                  )}

                  {step < 4 ? (
                    <button
                      type="button"
                      className="pill pill-lg pill-signal"
                      onClick={() => setStep((s) => s + 1)}
                      disabled={step === 3 && (!name || !email)}
                    >
                      Continue →
                    </button>
                  ) : (
                    <button type="submit" className="pill pill-lg pill-signal">
                      Open email draft ↗
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
      <ContactFooter />
    </>
  );
};
