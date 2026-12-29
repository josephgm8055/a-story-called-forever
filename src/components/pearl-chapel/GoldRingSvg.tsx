"use client";

/**
 * High-DPI metallic champagne-gold wedding band rendered in pure SVG
 * with layered warm gold, pearl specular highlight, and bevel shading
 * so two rings slide and interlock seamlessly inside #pc-promise.
 */
export function GoldRingSvg({
  idSuffix,
  className,
}: {
  idSuffix: string;
  className?: string;
}) {
  const outerGrad = `pc-ring-outer-${idSuffix}`;
  const innerGrad = `pc-ring-inner-${idSuffix}`;
  const sheenGrad = `pc-ring-sheen-${idSuffix}`;

  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={outerGrad} x1="18" y1="14" x2="104" y2="106" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f8e8b8" />
          <stop offset="22%" stopColor="#d7b162" />
          <stop offset="48%" stopColor="#fff3cf" />
          <stop offset="72%" stopColor="#b98e40" />
          <stop offset="100%" stopColor="#8c6725" />
        </linearGradient>
        <linearGradient id={innerGrad} x1="98" y1="18" x2="24" y2="102" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8a6523" />
          <stop offset="35%" stopColor="#d7b46a" />
          <stop offset="68%" stopColor="#f7e7ba" />
          <stop offset="100%" stopColor="#a47c32" />
        </linearGradient>
        <linearGradient id={sheenGrad} x1="28" y1="22" x2="62" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Subtle drop depth */}
      <circle cx="60" cy="62" r="42" stroke="rgba(120,88,28,0.18)" strokeWidth="11" />
      {/* Outer beveled gold band */}
      <circle cx="60" cy="60" r="42" stroke={`url(#${outerGrad})`} strokeWidth="10.5" />
      {/* Inner recessed metallic reflection */}
      <circle cx="60" cy="60" r="38.2" stroke={`url(#${innerGrad})`} strokeWidth="2.8" />
      {/* Specular pearl highlight rim */}
      <path
        d="M27 39 A41 41 0 0 1 78 23"
        stroke={`url(#${sheenGrad})`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M93 78 A41 41 0 0 1 56 101"
        stroke="#fff6dd"
        strokeOpacity="0.55"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
