'use client';

import React from 'react';

interface CapabilityArtProps {
  id: string;
}

/**
 * Cohesive stylized 3D clay-aesthetic artwork for the 6 cream capability cards.
 * Uses the real generated 3D render for Design Systems and custom shaded
 * geometric SVG sculptures for the other 5 cards.
 */
export const CapabilityArt: React.FC<CapabilityArtProps> = ({ id }) => {
  if (id === 'design-systems') {
    return (
      <img
        src="/images/design-systems.png"
        alt="3D clay design system modular blocks"
        style={{
          transform: 'scale(1.06)',
          filter: 'drop-shadow(0 26px 32px rgba(16, 17, 15, 0.16))',
        }}
      />
    );
  }

  if (id === 'research') {
    return (
      <svg viewBox="0 0 260 260" width="100%" height="100%" aria-hidden="true">
        <defs>
          <radialGradient id="clayDark" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#3a3d36" />
            <stop offset="100%" stopColor="#10110f" />
          </radialGradient>
          <radialGradient id="clayLime" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#e2ff8f" />
            <stop offset="100%" stopColor="#9cd919" />
          </radialGradient>
          <radialGradient id="clayLav" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#d7cbff" />
            <stop offset="100%" stopColor="#9681d9" />
          </radialGradient>
          <filter id="softSh" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#10110f" floodOpacity="0.18" />
          </filter>
        </defs>
        <g filter="url(#softSh)">
          <rect x="44" y="68" width="94" height="72" rx="18" fill="url(#clayLav)" transform="rotate(-11 91 104)" />
          <rect x="108" y="96" width="98" height="74" rx="18" fill="url(#clayLime)" transform="rotate(8 157 133)" />
          <circle cx="122" cy="124" r="48" fill="rgba(255,255,255,0.45)" stroke="url(#clayDark)" strokeWidth="18" />
          <rect x="155" y="158" width="66" height="22" rx="11" fill="url(#clayDark)" transform="rotate(44 155 158)" />
          <circle cx="105" cy="106" r="10" fill="#ffffff" opacity="0.65" />
        </g>
      </svg>
    );
  }

  if (id === 'wireframes') {
    return (
      <svg viewBox="0 0 260 260" width="100%" height="100%" aria-hidden="true">
        <defs>
          <filter id="wfSh" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#10110f" floodOpacity="0.18" />
          </filter>
        </defs>
        <g filter="url(#wfSh)">
          <rect x="42" y="42" width="110" height="84" rx="20" fill="#181916" />
          <rect x="58" y="60" width="44" height="12" rx="6" fill="#c7ff3e" />
          <rect x="58" y="82" width="78" height="10" rx="5" fill="#464841" />
          <rect x="58" y="100" width="54" height="10" rx="5" fill="#464841" />
          <path d="M152 84 C 194 84, 100 164, 134 176" fill="none" stroke="#c7ff3e" strokeWidth="10" strokeLinecap="round" />
          <rect x="116" y="138" width="104" height="78" rx="20" fill="#ffffff" stroke="#10110f" strokeWidth="6" />
          <circle cx="144" cy="176" r="14" fill="#b9a7ee" />
          <rect x="168" y="164" width="36" height="10" rx="5" fill="#10110f" />
          <rect x="168" y="180" width="26" height="8" rx="4" fill="#c7ff3e" />
        </g>
      </svg>
    );
  }

  if (id === 'ui-design') {
    return (
      <svg viewBox="0 0 260 260" width="100%" height="100%" aria-hidden="true">
        <defs>
          <filter id="uiSh" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#10110f" floodOpacity="0.18" />
          </filter>
        </defs>
        <g filter="url(#uiSh)">
          <rect x="38" y="86" width="110" height="110" rx="28" fill="#b9a7ee" transform="rotate(-12 93 141)" />
          <rect x="86" y="54" width="116" height="116" rx="30" fill="#c7ff3e" transform="rotate(8 144 112)" />
          <circle cx="152" cy="158" r="46" fill="#ffc83d" />
          <circle cx="104" cy="126" r="34" fill="#10110f" />
          <circle cx="104" cy="126" r="12" fill="#f2f0e8" />
        </g>
      </svg>
    );
  }

  if (id === 'prototyping') {
    return (
      <svg viewBox="0 0 260 260" width="100%" height="100%" aria-hidden="true">
        <defs>
          <filter id="ptSh" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#10110f" floodOpacity="0.18" />
          </filter>
        </defs>
        <g filter="url(#ptSh)">
          <rect x="50" y="34" width="104" height="184" rx="28" fill="#10110f" transform="rotate(-7 102 126)" />
          <rect x="66" y="58" width="72" height="58" rx="14" fill="#c7ff3e" transform="rotate(-7 102 87)" />
          <rect x="74" y="130" width="60" height="14" rx="7" fill="#f2f0e8" transform="rotate(-7 104 137)" />
          <rect x="78" y="154" width="44" height="12" rx="6" fill="#52544d" transform="rotate(-7 100 160)" />
          <path d="M138 92 C 192 92, 184 148, 212 156" fill="none" stroke="#b9a7ee" strokeWidth="10" strokeLinecap="round" />
          <path d="M168 148 L218 164 L190 184 L184 216 Z" fill="#c7ff3e" stroke="#10110f" strokeWidth="6" strokeLinejoin="round" />
        </g>
      </svg>
    );
  }

  // handoff
  return (
    <svg viewBox="0 0 260 260" width="100%" height="100%" aria-hidden="true">
      <defs>
        <filter id="hoSh" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#10110f" floodOpacity="0.18" />
        </filter>
      </defs>
      <g filter="url(#hoSh)">
        <rect x="34" y="54" width="126" height="126" rx="26" fill="none" stroke="#10110f" strokeWidth="8" strokeDasharray="16 10" />
        <rect x="26" y="46" width="16" height="16" rx="4" fill="#c7ff3e" stroke="#10110f" strokeWidth="4" />
        <rect x="152" y="46" width="16" height="16" rx="4" fill="#c7ff3e" stroke="#10110f" strokeWidth="4" />
        <rect x="26" y="172" width="16" height="16" rx="4" fill="#c7ff3e" stroke="#10110f" strokeWidth="4" />
        <rect x="92" y="96" width="132" height="96" rx="26" fill="#10110f" />
        <path d="M132 132 L116 144 L132 156" fill="none" stroke="#c7ff3e" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M184 132 L200 144 L184 156" fill="none" stroke="#c7ff3e" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="164" y1="126" x2="152" y2="162" stroke="#f2f0e8" strokeWidth="8" strokeLinecap="round" />
      </g>
    </svg>
  );
};
