"use client";

/**
 * Photorealistic 3D tilted oval champagne-gold wedding band (`210:134` aspect)
 * designed so ring A and ring B genuinely interlock when `.pc-ring.over` clips
 * the top half (`inset(0 0 50% 0)`) of ring A over ring B.
 */
export function GoldRingSvg({ idSuffix }: { idSuffix: string }) {
  const outerRim = `pc-r-outer-${idSuffix}`;
  const bandFace = `pc-r-face-${idSuffix}`;
  const innerWall = `pc-r-inner-${idSuffix}`;
  const sheen = `pc-r-sheen-${idSuffix}`;
  const rimEdge = `pc-r-edge-${idSuffix}`;

  return (
    <svg viewBox="0 0 210 134" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={outerRim} x1="18" y1="18" x2="192" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c79a42" />
          <stop offset="18%" stopColor="#fae8b3" />
          <stop offset="36%" stopColor="#e5be67" />
          <stop offset="56%" stopColor="#fff6d6" />
          <stop offset="76%" stopColor="#b98a35" />
          <stop offset="100%" stopColor="#7f5b1d" />
        </linearGradient>
        <linearGradient id={bandFace} x1="25" y1="12" x2="180" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff1c4" />
          <stop offset="22%" stopColor="#d8ae58" />
          <stop offset="48%" stopColor="#9d742b" />
          <stop offset="68%" stopColor="#f9e6b2" />
          <stop offset="88%" stopColor="#c7983e" />
          <stop offset="100%" stopColor="#856020" />
        </linearGradient>
        <linearGradient id={innerWall} x1="105" y1="20" x2="105" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#785419" />
          <stop offset="42%" stopColor="#d6ae5d" />
          <stop offset="70%" stopColor="#f8e8be" />
          <stop offset="100%" stopColor="#8f6823" />
        </linearGradient>
        <linearGradient id={sheen} x1="35" y1="20" x2="118" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#fff4cf" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={rimEdge} x1="0" y1="67" x2="210" y2="67" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff5d4" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#9a722a" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#fff4cf" stopOpacity="0.7" />
        </linearGradient>
      </defs>

      {/* Recessed inner gold wall (3D thickness illusion) */}
      <ellipse
        cx="105"
        cy="69"
        rx="82"
        ry="46"
        stroke={`url(#${innerWall})`}
        strokeWidth="13.5"
      />
      {/* Main convex outer gold band */}
      <ellipse
        cx="105"
        cy="66"
        rx="86"
        ry="49"
        stroke={`url(#${outerRim})`}
        strokeWidth="18"
      />
      {/* Polished chamfer crest */}
      <ellipse
        cx="105"
        cy="66"
        rx="86"
        ry="49"
        stroke={`url(#${bandFace})`}
        strokeWidth="11"
        strokeOpacity="0.65"
      />
      {/* Thin dark antique hairline around inner bevel */}
      <ellipse
        cx="105"
        cy="66"
        rx="77.2"
        ry="40.5"
        stroke="#78561d"
        strokeOpacity="0.32"
        strokeWidth="1.4"
      />
      {/* Outer micro edge highlight */}
      <ellipse
        cx="105"
        cy="66"
        rx="94.5"
        ry="57.2"
        stroke={`url(#${rimEdge})`}
        strokeWidth="1.2"
      />
      {/* Specular pearl light arcs */}
      <path
        d="M34 49 C50 25, 108 15, 152 27"
        stroke={`url(#${sheen})`}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M174 84 C156 108, 102 118, 60 106"
        stroke="#fff6dc"
        strokeOpacity="0.6"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Crisp star glint */}
      <g transform="translate(57 28)" opacity="0.92">
        <path d="M0 -7 L1.3 -1.3 L7 0 L1.3 1.3 L0 7 L-1.3 1.3 L-7 0 L-1.3 -1.3 Z" fill="#fffdf5" />
      </g>
    </svg>
  );
}
