"use client";

/**
 * High-luxury 3D tilted oval champagne-gold wedding band (`210:134` aspect)
 * with satin-gold bevels, rose-champagne inner reflections, and a continuous
 * animated metallic sheen sweep gliding across the band face.
 */
export function GoldRingSvg({ idSuffix }: { idSuffix: string }) {
  const outerRim = `pc-r-outer-${idSuffix}`;
  const bandFace = `pc-r-face-${idSuffix}`;
  const innerWall = `pc-r-inner-${idSuffix}`;
  const sheen = `pc-r-sheen-${idSuffix}`;
  const sweep = `pc-r-sweep-${idSuffix}`;
  const clipBand = `pc-r-clip-${idSuffix}`;

  return (
    <svg viewBox="0 0 210 134" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={outerRim} x1="12" y1="10" x2="198" y2="124" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#b88935" />
          <stop offset="16%" stopColor="#fff0be" />
          <stop offset="34%" stopColor="#e3b659" />
          <stop offset="52%" stopColor="#fff9e2" />
          <stop offset="70%" stopColor="#c4943a" />
          <stop offset="86%" stopColor="#f6df9e" />
          <stop offset="100%" stopColor="#7a561a" />
        </linearGradient>
        <linearGradient id={bandFace} x1="20" y1="8" x2="188" y2="126" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff5d0" />
          <stop offset="20%" stopColor="#dca94f" />
          <stop offset="44%" stopColor="#9d7126" />
          <stop offset="64%" stopColor="#fae7b1" />
          <stop offset="84%" stopColor="#c7953b" />
          <stop offset="100%" stopColor="#805a1b" />
        </linearGradient>
        <linearGradient id={innerWall} x1="105" y1="18" x2="105" y2="114" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6c4b14" />
          <stop offset="35%" stopColor="#d8ad56" />
          <stop offset="66%" stopColor="#fdf0c7" />
          <stop offset="100%" stopColor="#8c6320" />
        </linearGradient>
        <linearGradient id={sheen} x1="30" y1="18" x2="126" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="52%" stopColor="#fff5d4" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={sweep} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="45%" stopColor="#fffdf2" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#fff7d6" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <mask id={clipBand}>
          <ellipse cx="105" cy="66" rx="86" ry="49" stroke="#ffffff" strokeWidth="19" fill="none" />
        </mask>
      </defs>

      {/* Recessed inner gold wall (3D thickness) */}
      <ellipse cx="105" cy="70" rx="82" ry="46" stroke={`url(#${innerWall})`} strokeWidth="14" />
      {/* Main convex outer gold band */}
      <ellipse cx="105" cy="66" rx="86" ry="49" stroke={`url(#${outerRim})`} strokeWidth="18.5" />
      {/* Polished chamfer crest */}
      <ellipse
        cx="105"
        cy="66"
        rx="86"
        ry="49"
        stroke={`url(#${bandFace})`}
        strokeWidth="11.5"
        strokeOpacity="0.68"
      />
      {/* Animated shimmer sweep across metallic surface */}
      <g mask={`url(#${clipBand})`}>
        <rect
          x="-60"
          y="-10"
          width="74"
          height="160"
          fill={`url(#${sweep})`}
          transform="skewX(-24)"
          className="pc-ring-shimmer-rect"
        />
      </g>
      {/* Inner recessed hairline */}
      <ellipse
        cx="105"
        cy="66"
        rx="77"
        ry="40"
        stroke="#6f4d18"
        strokeOpacity="0.34"
        strokeWidth="1.4"
      />
      {/* Outer micro edge highlight */}
      <ellipse
        cx="105"
        cy="66"
        rx="95"
        ry="57.5"
        stroke="#fff5d2"
        strokeOpacity="0.68"
        strokeWidth="1.3"
      />
      {/* Specular pearl light arcs */}
      <path
        d="M32 50 C48 24, 108 13, 156 26"
        stroke={`url(#${sheen})`}
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M175 84 C156 109, 102 119, 58 106"
        stroke="#fff8e0"
        strokeOpacity="0.68"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Tiny solitaire diamond crest highlight */}
      <g transform="translate(56 28)">
        <path d="M0 -8.5 L1.6 -1.6 L8.5 0 L1.6 1.6 L0 8.5 L-1.6 1.6 L-8.5 0 L-1.6 -1.6 Z" fill="#fffef8" />
        <circle cx="0" cy="0" r="2.2" fill="#fff7da" />
      </g>
    </svg>
  );
}
