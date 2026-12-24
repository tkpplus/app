import React, { useState } from 'react';

export const OFFICIAL_LOGO_URL = '/juegos/januca/logo_839df94f.webp';

interface TorahKidsLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Displays the official Torah Kids Puppets brand logo provided by the user,
 * with a clean embroidered SVG crest fallback if the raster asset fails to load.
 */
export const TorahKidsLogo: React.FC<TorahKidsLogoProps> = ({
  compact = false,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <div className={`inline-flex items-center gap-3 ${className}`}>
        <img
          src={OFFICIAL_LOGO_URL}
          alt="Torah Kids Puppets"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={
            compact
              ? 'h-10 sm:h-11 w-auto object-contain drop-shadow-[0_3px_10px_rgba(0,0,0,0.65)] select-none'
              : 'h-20 sm:h-24 md:h-28 w-auto object-contain drop-shadow-[0_8px_22px_rgba(0,0,0,0.72)] select-none'
          }
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        viewBox="0 0 64 64"
        className={compact ? 'w-10 h-10 shrink-0' : 'w-14 h-14 shrink-0'}
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="30" fill="#182b4d" stroke="#d99430" strokeWidth="2.6" />
        <rect x="20" y="21" width="9" height="24" rx="2.5" fill="#f3e5c3" stroke="#7d4a1e" strokeWidth="1.4" />
        <rect x="35" y="21" width="9" height="24" rx="2.5" fill="#f3e5c3" stroke="#7d4a1e" strokeWidth="1.4" />
        <rect x="28" y="23" width="8" height="20" fill="#e6cfa0" />
      </svg>
      <span
        className={`font-display font-extrabold tracking-tight text-[#ffe89e] ${
          compact ? 'text-base' : 'text-xl sm:text-2xl'
        }`}
      >
        Torah Kids Puppets
      </span>
    </div>
  );
};

/**
 * Bespoke inline SVG Title Lockup ("JANUCÁ: LABERINTO DE LA LUZ")
 * combining terracotta amphora framing, Greek meander accents, and Chanukiah flame.
 */
export const ChanukahTitleLockup: React.FC = () => {
  return (
    <svg
      viewBox="0 0 640 160"
      className="w-full max-w-[490px] h-auto overflow-visible"
      role="img"
      aria-label="Janucá: Laberinto de la Luz"
    >
      <defs>
        <linearGradient id="titleGold" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fff4c4" />
          <stop offset="52%" stopColor="#f5c352" />
          <stop offset="100%" stopColor="#cf7e2c" />
        </linearGradient>
        <filter id="titleDrop" x="-8%" y="-10%" width="116%" height="130%">
          <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#070c17" floodOpacity="0.9" />
        </filter>
      </defs>

      {/* Ornamental top Greek amphora rule + central Chanukah flame */}
      <g opacity="0.95">
        <line x1="20" y1="22" x2="275" y2="22" stroke="#e49456" strokeWidth="2.2" />
        <line x1="365" y1="22" x2="620" y2="22" stroke="#e49456" strokeWidth="2.2" />
        <path
          d="M286 22 L294 14 L302 22 L294 30 Z M338 22 L346 14 L354 22 L346 30 Z"
          fill="#e49456"
        />
        <path
          d="M320 4 C327 13 326 22 320 27 C314 22 313 13 320 4 Z"
          fill="#ffab2e"
        />
        <ellipse cx="320" cy="19" rx="2.6" ry="4.8" fill="#fff8d6" />
      </g>

      {/* Main Title: JANUCÁ */}
      <text
        x="320"
        y="94"
        textAnchor="middle"
        fill="url(#titleGold)"
        stroke="#2b160b"
        strokeWidth="7.5"
        paintOrder="stroke fill"
        filter="url(#titleDrop)"
        style={{
          fontFamily: '"Fraunces", Georgia, serif',
          fontWeight: 800,
          fontSize: '74px',
          letterSpacing: '0.04em',
        }}
      >
        JANUCÁ
      </text>

      {/* Terracotta stitched banner for subtitle */}
      <g filter="url(#titleDrop)">
        <rect
          x="108"
          y="112"
          width="424"
          height="38"
          rx="8"
          fill="#9e4321"
          stroke="#f5c75d"
          strokeWidth="2.2"
        />
        <rect
          x="114"
          y="117"
          width="412"
          height="28"
          rx="5"
          fill="none"
          stroke="#f8df9d"
          strokeWidth="1"
          strokeDasharray="4 4"
          opacity="0.7"
        />
        <text
          x="320"
          y="137"
          textAnchor="middle"
          fill="#fff5d8"
          style={{
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontWeight: 800,
            fontSize: '18px',
            letterSpacing: '0.2em',
          }}
        >
          LABERINTO DE LA LUZ
        </text>
      </g>
    </svg>
  );
};
