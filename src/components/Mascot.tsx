import React from 'react';

/**
 * "Pip", Principia's original study-owl mascot (pure SVG, no external assets).
 * Animations are CSS-only and disabled by prefers-reduced-motion in index.css.
 */
export const Mascot: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 240 270" className={className} role="img" aria-label="Pip the study owl">
    <defs>
      <linearGradient id="pip-body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4C96F7" />
        <stop offset="1" stopColor="#2C6FE0" />
      </linearGradient>
      <linearGradient id="pip-wing" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3B82F6" />
        <stop offset="1" stopColor="#1D5FD0" />
      </linearGradient>
    </defs>

    {/* ground shadow */}
    <ellipse cx="120" cy="250" rx="98" ry="15" fill="#1B2A4A" />

    <g className="mascot-float">
      {/* feet */}
      <path d="M92 226c-6 10-2 16 8 16s12-6 9-16z" fill="#F59E0B" />
      <path d="M131 226c-3 10-1 16 9 16s14-6 8-16z" fill="#F59E0B" />

      {/* body */}
      <path
        d="M120 52c-46 0-76 34-76 86 0 50 30 92 76 92s76-42 76-92c0-52-30-86-76-86z"
        fill="url(#pip-body)"
      />
      {/* ear tufts */}
      <path d="M62 82l-6-34 34 18z" fill="#2C6FE0" />
      <path d="M178 82l6-34-34 18z" fill="#2C6FE0" />

      {/* belly */}
      <ellipse cx="120" cy="178" rx="48" ry="46" fill="#E3EEFF" />
      <g fill="none" stroke="#A9C8FA" strokeWidth="3" strokeLinecap="round">
        <path d="M98 162q6 6 12 0" />
        <path d="M118 162q6 6 12 0" />
        <path d="M138 162q-1 5 4 3" />
        <path d="M106 180q6 6 12 0" />
        <path d="M126 180q6 6 12 0" />
        <path d="M114 198q6 6 12 0" />
      </g>

      {/* left wing (waving) */}
      <g className="mascot-wave">
        <path d="M60 140c-24 2-36-22-30-44 14 2 34 18 38 36z" fill="url(#pip-wing)" />
      </g>

      {/* right wing gripping a pencil (drawn in front of the body) */}
      <g transform="rotate(22 204 150)">
        <rect x="199" y="100" width="11" height="64" rx="2.5" fill="#FACC15" />
        <rect x="199" y="100" width="11" height="9" rx="2.5" fill="#F472B6" />
        <rect x="199" y="108" width="11" height="3.5" fill="#CBD5E1" />
        <path d="M199 164h11l-5.5 13z" fill="#FDE68A" />
        <path d="M203 173h3l-1.5 4z" fill="#1B2A4A" />
      </g>
      <path d="M182 128c22 4 30 40 12 66-13-6-20-34-12-66z" fill="url(#pip-wing)" />

      {/* face disc */}
      <ellipse cx="96" cy="112" rx="30" ry="28" fill="#F8FBFF" />
      <ellipse cx="144" cy="112" rx="30" ry="28" fill="#F8FBFF" />

      {/* eyes */}
      <g className="mascot-blink">
        <circle cx="98" cy="114" r="11" fill="#1B2A4A" />
        <circle cx="142" cy="114" r="11" fill="#1B2A4A" />
        <circle cx="102" cy="110" r="3.6" fill="#fff" />
        <circle cx="146" cy="110" r="3.6" fill="#fff" />
      </g>

      {/* round glasses */}
      <g fill="none" stroke="#1B2A4A" strokeWidth="4.5">
        <circle cx="97" cy="113" r="22" />
        <circle cx="143" cy="113" r="22" />
        <path d="M119 111q1-5 2 0" strokeLinecap="round" />
        <path d="M75 108l-11-4" strokeLinecap="round" />
        <path d="M165 108l11-4" strokeLinecap="round" />
      </g>

      {/* cheeks + beak */}
      <ellipse cx="80" cy="138" rx="8" ry="5" fill="#F9A8D4" opacity="0.75" />
      <ellipse cx="160" cy="138" rx="8" ry="5" fill="#F9A8D4" opacity="0.75" />
      <path d="M112 132h16l-8 13z" fill="#F59E0B" />

      {/* tiny graduation cap */}
      <g transform="rotate(-8 120 52)">
        <path d="M86 50l34-14 34 14-34 14z" fill="#1B2A4A" />
        <path d="M104 56v12c10 6 22 6 32 0V56l-16 7z" fill="#24365E" />
        <path d="M150 52v18" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
        <circle cx="150" cy="72" r="3.5" fill="#FACC15" />
      </g>
    </g>
  </svg>
);
