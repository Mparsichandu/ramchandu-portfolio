import React from 'react';

export type GlyphName =
  | 'sqcirc'
  | 'starburst'
  | 'clover'
  | 'pinwheel'
  | 'spark'
  | 'pentool'
  | 'layers'
  | 'target'
  | 'globe'
  | 'burst'
  | 'tri'
  | 'orbit'
  | 'rays'
  | 'ddd'
  | 'dots'
  | 'flower'
  | 'cross'
  | 'circsq';

interface GlyphProps {
  name: GlyphName;
  className?: string;
}

export const Glyph: React.FC<GlyphProps> = ({ name, className = '' }) => {
  switch (name) {
    case 'sqcirc':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="currentColor" aria-hidden="true">
          <rect x="4" y="4" width="32" height="32" rx="8" fill="none" stroke="currentColor" strokeWidth="5" />
          <circle cx="20" cy="20" r="7" />
        </svg>
      );
    case 'starburst':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="currentColor" aria-hidden="true">
          <path d="M20 2l3.8 11.4L34.5 7l-6.4 10.7L39 20l-10.9 2.3L34.5 33l-10.7-6.4L20 38l-3.8-11.4L5.5 33l6.4-10.7L1 20l10.9-2.3L5.5 7l10.7 6.4z" />
        </svg>
      );
    case 'clover':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="currentColor" aria-hidden="true">
          <circle cx="13" cy="13" r="8" />
          <circle cx="27" cy="13" r="8" />
          <circle cx="13" cy="27" r="8" />
          <circle cx="27" cy="27" r="8" />
          <circle cx="20" cy="20" r="5" />
        </svg>
      );
    case 'pinwheel':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="currentColor" aria-hidden="true">
          <path d="M20 4c6 0 10 4 10 10H20V4zm16 16c0 6-4 10-10 10V20h10zM20 36c-6 0-10-4-10-10h10v10zM4 20c0-6 4-10 10-10v10H4z" />
        </svg>
      );
    case 'spark':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="20" cy="20" r="14" />
          <polygon points="26.5,13.5 22.8,22.8 13.5,26.5 17.2,17.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'pentool':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 6l12 12-16 14-12-2 2-12L22 6z" />
          <circle cx="20" cy="20" r="3" fill="currentColor" stroke="none" />
          <line x1="6" y1="30" x2="17" y2="23" />
        </svg>
      );
    case 'layers':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="20,6 35,14 20,22 5,14" />
          <polyline points="5,21 20,29 35,21" />
          <polyline points="5,28 20,36 35,28" />
        </svg>
      );
    case 'target':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth="3.2" aria-hidden="true">
          <circle cx="20" cy="20" r="14" />
          <circle cx="20" cy="20" r="7" />
          <circle cx="20" cy="20" r="2.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'globe':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth="3.2" aria-hidden="true">
          <circle cx="20" cy="20" r="15" />
          <ellipse cx="20" cy="20" rx="7" ry="15" />
          <line x1="5" y1="20" x2="35" y2="20" />
        </svg>
      );
    case 'burst':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
          <line x1="20" y1="4" x2="20" y2="36" />
          <line x1="4" y1="20" x2="36" y2="20" />
          <line x1="8.7" y1="8.7" x2="31.3" y2="31.3" />
          <line x1="31.3" y1="8.7" x2="8.7" y2="31.3" />
        </svg>
      );
    case 'tri':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="currentColor" aria-hidden="true">
          <path d="M20 5l16 28H4L20 5z" />
        </svg>
      );
    case 'orbit':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth="3.2" aria-hidden="true">
          <circle cx="20" cy="20" r="6" fill="currentColor" stroke="none" />
          <ellipse cx="20" cy="20" rx="16" ry="7" transform="rotate(-35 20 20)" />
          <ellipse cx="20" cy="20" rx="16" ry="7" transform="rotate(35 20 20)" />
        </svg>
      );
    case 'rays':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round" aria-hidden="true">
          <line x1="20" y1="3" x2="20" y2="11" />
          <line x1="20" y1="29" x2="20" y2="37" />
          <line x1="3" y1="20" x2="11" y2="20" />
          <line x1="29" y1="20" x2="37" y2="20" />
          <line x1="8" y1="8" x2="14" y2="14" />
          <line x1="26" y1="26" x2="32" y2="32" />
          <line x1="32" y1="8" x2="26" y2="14" />
          <line x1="14" y1="26" x2="8" y2="32" />
        </svg>
      );
    case 'ddd':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="currentColor" aria-hidden="true">
          <path d="M8 8h10a12 12 0 110 24H8V8zm8 7v10h2a5 5 0 000-10h-2z" />
        </svg>
      );
    case 'dots':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="currentColor" aria-hidden="true">
          <circle cx="10" cy="10" r="4.5" />
          <circle cx="20" cy="10" r="4.5" />
          <circle cx="30" cy="10" r="4.5" />
          <circle cx="10" cy="20" r="4.5" />
          <circle cx="20" cy="20" r="4.5" />
          <circle cx="30" cy="20" r="4.5" />
          <circle cx="10" cy="30" r="4.5" />
          <circle cx="20" cy="30" r="4.5" />
          <circle cx="30" cy="30" r="4.5" />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="currentColor" aria-hidden="true">
          <circle cx="20" cy="10" r="6.5" />
          <circle cx="20" cy="30" r="6.5" />
          <circle cx="10" cy="20" r="6.5" />
          <circle cx="30" cy="20" r="6.5" />
          <circle cx="20" cy="20" r="5" fill="#10110f" />
        </svg>
      );
    case 'cross':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="currentColor" aria-hidden="true">
          <rect x="15" y="4" width="10" height="32" rx="3" />
          <rect x="4" y="15" width="32" height="10" rx="3" />
        </svg>
      );
    case 'circsq':
      return (
        <svg viewBox="0 0 40 40" className={className} fill="currentColor" aria-hidden="true">
          <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="4.5" />
          <rect x="13" y="13" width="14" height="14" rx="3" />
        </svg>
      );
  }
};
