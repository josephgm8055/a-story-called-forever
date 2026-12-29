"use client";

/**
 * Ultra-glossy 3D tilted oval 22K champagne-gold wedding band (`210:134` aspect)
 * with high-contrast mirror reflections, double chamfered bevels, dual animated
 * metallic sheen sweeps, a solitaire diamond star highlight, and an optional
 * curved laser-engraved name along the front lower gold band face.
 */
export function GoldRingSvg({
  idSuffix,
  engraveName,
  engraveOffset = "50%",
}: {
  idSuffix: string;
  engraveName?: string;
  engraveOffset?: string;
}) {
  const outerRim = `pc-r-outer-${idSuffix}`;
  const bandFace = `pc-r-face-${idSuffix}`;
  const innerWall = `pc-r-inner-${idSuffix}`;
  const topGloss = `pc-r-top-${idSuffix}`;
  const lowGloss = `pc-r-low-${idSuffix}`;
  const sweep = `pc-r-sweep-${idSuffix}`;
  const clipBand = `pc-r-clip-${idSuffix}`;
  const softBlur = `pc-r-blur-${idSuffix}`;
  const textArc = `pc-r-arc-${idSuffix}`;
  const textArcHi = `pc-r-arc-hi-${idSuffix}`;

  return (
    <svg viewBox="0 0 210 134" fill="none" aria-hidden="true">
      <defs>
        {/* High-contrast 22K mirror-polished outer gold */}
        <linearGradient id={outerRim} x1="8" y1="6" x2="202" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6f480c" />
          <stop offset="12%" stopColor="#fff7d4" />
          <stop offset="22%" stopColor="#ffffff" />
          <stop offset="32%" stopColor="#dfa43a" />
          <stop offset="46%" stopColor="#855710" />
          <stop offset="56%" stopColor="#fff3c4" />
          <stop offset="68%" stopColor="#f0c35e" />
          <stop offset="80%" stopColor="#ffffff" />
          <stop offset="90%" stopColor="#b57f22" />
          <stop offset="100%" stopColor="#5a3908" />
        </linearGradient>

        {/* Convex liquid-gold polished face */}
        <linearGradient id={bandFace} x1="16" y1="12" x2="194" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fffdf2" />
          <stop offset="16%" stopColor="#f3ca6b" />
          <stop offset="34%" stopColor="#a87018" />
          <stop offset="50%" stopColor="#fff9e2" />
          <stop offset="64%" stopColor="#e5b146" />
          <stop offset="82%" stopColor="#80520d" />
          <stop offset="100%" stopColor="#f7da8c" />
        </linearGradient>

        {/* Deep 3D inner wall */}
        <linearGradient id={innerWall} x1="105" y1="18" x2="105" y2="116" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4d2f06" />
          <stop offset="28%" stopColor="#c58f2e" />
          <stop offset="58%" stopColor="#fff3c9" />
          <stop offset="78%" stopColor="#a9741c" />
          <stop offset="100%" stopColor="#593807" />
        </linearGradient>

        {/* Specular liquid-glass arcs */}
        <linearGradient id={topGloss} x1="28" y1="16" x2="146" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="48%" stopColor="#fff8d8" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={lowGloss} x1="48" y1="98" x2="164" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="32%" stopColor="#fffef8" stopOpacity="0.95" />
          <stop offset="52%" stopColor="#ffefb5" stopOpacity="0.78" />
          <stop offset="78%" stopColor="#ffffff" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* Dual-stripe diagonal mirror sheen sweep */}
        <linearGradient id={sweep} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="32%" stopColor="#fffdf2" stopOpacity="0.92" />
          <stop offset="42%" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="58%" stopColor="#fffef6" stopOpacity="0.96" />
          <stop offset="72%" stopColor="#fff2bf" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        <filter id={softBlur} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>

        <mask id={clipBand}>
          <ellipse cx="105" cy="66" rx="86" ry="49" stroke="#ffffff" strokeWidth="21" fill="none" />
        </mask>

        {/* Front lower curve (reads upright left -> right inside the glossy outer band) */}
        <path id={textArc} d="M 19 66 A 86 49 0 0 0 191 66" fill="none" />
        <path id={textArcHi} d="M 19 66.9 A 86 49 0 0 0 191 66.9" fill="none" />
      </defs>

      {/* Recessed inner gold wall (rich 3D thickness) */}
      <ellipse cx="105" cy="70.5" rx="82" ry="46" stroke={`url(#${innerWall})`} strokeWidth="14.5" />

      {/* Main convex mirror-gold band */}
      <ellipse cx="105" cy="66" rx="86" ry="49" stroke={`url(#${outerRim})`} strokeWidth="20.5" />

      {/* Bright chamfered dome crest */}
      <ellipse
        cx="105"
        cy="66"
        rx="86"
        ry="49"
        stroke={`url(#${bandFace})`}
        strokeWidth="12.8"
        strokeOpacity="0.82"
      />

      {/* Soft glossy crown band reflection (gives true liquid-metal depth) */}
      <path
        d="M 28 54 C 44 21, 118 11, 168 29"
        stroke={`url(#${topGloss})`}
        strokeWidth="5.2"
        strokeLinecap="round"
        filter={`url(#${softBlur})`}
      />
      <path
        d="M 38 96 C 68 115, 142 115, 174 94"
        stroke={`url(#${lowGloss})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        filter={`url(#${softBlur})`}
      />

      {/* Animated dual-stripe mirror shimmer sweep */}
      <g mask={`url(#${clipBand})`}>
        <rect
          x="-72"
          y="-10"
          width="88"
          height="160"
          fill={`url(#${sweep})`}
          transform="skewX(-24)"
          className="pc-ring-shimmer-rect"
        />
      </g>

      {/* Razor-sharp inner & outer diamond-cut edge rims */}
      <ellipse
        cx="105"
        cy="66"
        rx="75.8"
        ry="39"
        stroke="#523306"
        strokeOpacity="0.46"
        strokeWidth="1.4"
      />
      <ellipse
        cx="105"
        cy="66"
        rx="96.2"
        ry="59.2"
        stroke="#fffbe8"
        strokeOpacity="0.88"
        strokeWidth="1.4"
      />
      <ellipse
        cx="105"
        cy="66"
        rx="93.2"
        ry="56.2"
        stroke="#7e520f"
        strokeOpacity="0.32"
        strokeWidth="0.9"
      />

      {/* Crisp hard specular glints */}
      <path
        d="M 33 48 C 50 23, 108 13, 154 25"
        stroke="#ffffff"
        strokeOpacity="0.92"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M 176 80 C 166 95, 148 106, 128 110"
        stroke="#fffdf0"
        strokeOpacity="0.72"
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Laser-engraved couple name curved along the glossy front face */}
      {engraveName ? (
        <g>
          <text
            fill="#fffbe4"
            fillOpacity="0.88"
            fontSize="13.2"
            fontWeight="600"
            fontStyle="italic"
            letterSpacing={engraveName.length > 7 ? "0.06em" : "0.11em"}
            style={{ fontFamily: "var(--caps), Georgia, serif" }}
          >
            <textPath
              href={`#${textArcHi}`}
              startOffset={engraveOffset}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {engraveName}
            </textPath>
          </text>
          <text
            fill="#472a06"
            stroke="#2a1702"
            strokeWidth="0.28"
            fontSize="13.2"
            fontWeight="600"
            fontStyle="italic"
            letterSpacing={engraveName.length > 7 ? "0.06em" : "0.11em"}
            style={{ fontFamily: "var(--caps), Georgia, serif" }}
          >
            <textPath
              href={`#${textArc}`}
              startOffset={engraveOffset}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {engraveName}
            </textPath>
          </text>
        </g>
      ) : null}

      {/* Solitaire diamond star glint on crest */}
      <g transform="translate(56 27)">
        <path
          d="M0 -9.5 L1.7 -1.7 L9.5 0 L1.7 1.7 L0 9.5 L-1.7 1.7 L-9.5 0 L-1.7 -1.7 Z"
          fill="#ffffff"
        />
        <circle cx="0" cy="0" r="2.4" fill="#fff8de" />
      </g>
      <g transform="translate(160 30) scale(0.58)">
        <path
          d="M0 -9 L1.6 -1.6 L9 0 L1.6 1.6 L0 9 L-1.6 1.6 L-9 0 L-1.6 -1.6 Z"
          fill="#fffef8"
          fillOpacity="0.92"
        />
      </g>
    </svg>
  );
}
