"use client";

import { useEffect, useRef } from "react";
import type { AtlasMapConfig } from "@/config/venues.real";
import type { RouteConnection, VenueLocation } from "@/config/venues.placeholders";

function CoconutPalm({
  x,
  y,
  scale = 1,
  lean = 1,
  delay = 0,
  reducedMotion = false,
}: {
  x: number;
  y: number;
  scale?: number;
  lean?: number;
  delay?: number;
  reducedMotion?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale * lean} ${scale})`}>
      <ellipse cx="6" cy="2" rx="9" ry="2.8" fill="#2f5232" fillOpacity="0.18" />
      <g
        className={reducedMotion ? undefined : "map-palm-sway"}
        style={reducedMotion ? undefined : { animationDelay: `${delay}s` }}
      >
        <path
          d="M0 0 C1.5 -10, 4.5 -19, 8.5 -27"
          stroke="#7c5636"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />
        <g transform="translate(8.5 -27)" strokeLinecap="round" fill="none">
          <path d="M0 0 C-7 -5, -13 -3, -18 4" stroke="#2d7a42" strokeWidth="1.9" />
          <path d="M0 0 C-5 -9, -12 -10, -17 -6" stroke="#3d9953" strokeWidth="1.7" />
          <path d="M0 0 C-1 -10, 5 -14, 11 -11" stroke="#45aa59" strokeWidth="1.7" />
          <path d="M0 0 C7 -7, 13 -6, 17 -1" stroke="#2e8246" strokeWidth="1.9" />
          <path d="M0 0 C9 -1, 13 5, 14 10" stroke="#3f914f" strokeWidth="1.6" />
          {/* Tiny coconuts cluster */}
          <circle cx="-1.5" cy="2" r="1.6" fill="#9c6a27" />
          <circle cx="1.6" cy="2.3" r="1.5" fill="#b47d30" />
        </g>
      </g>
    </g>
  );
}

function TropicalCanopy({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity="0.88">
      <ellipse cx="0" cy="4" rx="18" ry="6" fill="#2c5330" fillOpacity="0.14" />
      <circle cx="-8" cy="-1" r="9.5" fill="#529251" />
      <circle cx="8" cy="-2" r="9" fill="#468348" />
      <circle cx="-1" cy="-8" r="10.5" fill="#69ad5f" />
      <circle cx="3" cy="-11" r="4.5" fill="#8cc974" fillOpacity="0.65" />
      {/* Tiny hibiscus/jasmine highlight dots */}
      <circle cx="-6" cy="-5" r="1.1" fill="#fde68a" />
      <circle cx="6" cy="-4" r="1.0" fill="#fef3c7" />
    </g>
  );
}

/**
 * Custom editorial icon modeled closely on St. Thomas Mount Syro-Malabar
 * Catholic Church, Kothanalloor (from Palai Diocese parish photograph):
 * terracotta red-tiled triple towers, sweeping lower porch roof, blue stained
 * glass gable windows, sacred center mural hint, striped tiled courtyard, and
 * golden Mar Thoma cross.
 */
function StThomasMountChurchIcon({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* Warm terracotta & gold striped tiled plaza courtyard */}
      <ellipse cx="0" cy="12" rx="30" ry="11" fill="#d9754d" stroke="#8f462c" strokeWidth="1" />
      <path d="M-22 10 L-8 19 M-6 7 L10 19 M10 7 L22 14" stroke="#f2be5c" strokeWidth="1.3" strokeOpacity="0.85" />
      {/* Side wing whitewashed nave hint */}
      <rect x="11" y="-12" width="12" height="19" fill="#faf5ea" stroke="#8f785c" strokeWidth="0.7" />
      {/* Flanking Left Lower Tower */}
      <rect x="-21" y="-22" width="12" height="22" fill="#fcfaf5" stroke="#8a7a65" strokeWidth="0.8" />
      <polygon points="-24,-21 -15,-30 -6,-21" fill="#c84b31" stroke="#7d2b1c" strokeWidth="0.8" />
      <polygon points="-18,-22 -15,-27 -12,-22" fill="#1d4ed8" />
      <rect x="-17.5" y="-17" width="5" height="6.5" rx="0.5" fill="#9bc2b8" stroke="#c2a66e" strokeWidth="0.5" />
      {/* Flanking Right Lower Tower */}
      <rect x="9" y="-22" width="12" height="22" fill="#fcfaf5" stroke="#8a7a65" strokeWidth="0.8" />
      <polygon points="6,-21 15,-30 24,-21" fill="#c84b31" stroke="#7d2b1c" strokeWidth="0.8" />
      <polygon points="12,-22 15,-27 18,-22" fill="#1d4ed8" />
      <rect x="12.5" y="-17" width="5" height="6.5" rx="0.5" fill="#b49eb8" stroke="#c2a66e" strokeWidth="0.5" />
      {/* Tall Central Tower */}
      <rect x="-10" y="-33" width="20" height="30" fill="#fffdf8" stroke="#7f6f5b" strokeWidth="0.9" />
      {/* Central St. Thomas mural hint */}
      <rect x="-4.5" y="-26" width="9" height="11" rx="0.8" fill="#d9e4d8" stroke="#b99a56" strokeWidth="0.6" />
      <circle cx="0" cy="-22.5" r="2" fill="#e5b961" />
      <path d="M-2.4 -16.5 C-2 -20.5, 2 -20.5, 2.4 -16.5 Z" fill="#c97d5d" />
      {/* Central Red-Tiled Gable Roof with signature Blue Stained-Glass Triangle */}
      <polygon points="-13.5,-32 0,-45 13.5,-32" fill="#c84b31" stroke="#7d2b1c" strokeWidth="0.9" />
      <polygon points="-6.5,-33 0,-41 6.5,-33" fill="#1e40af" stroke="#eff6ff" strokeWidth="0.5" />
      {/* Sweeping wide terracotta lower porch hipped roof */}
      <polygon points="-24,0 -13,-12 13,-12 24,0" fill="#d6553a" stroke="#7d2b1c" strokeWidth="0.9" />
      <polygon points="-9,-12 0,-18 9,-12" fill="#e0674c" stroke="#7d2b1c" strokeWidth="0.7" />
      {/* Porch columns & triple wooden doors */}
      <rect x="-20" y="0" width="40" height="9" fill="#fdf8ef" stroke="#8b7355" strokeWidth="0.7" />
      {[-16, -7, 7, 16].map((cx) => (
        <line key={cx} x1={cx} y1="0" x2={cx} y2="9" stroke="#a3492c" strokeWidth="1.6" />
      ))}
      <path d="M-3.2 9 V3 C-3.2 0.8, 3.2 0.8, 3.2 3 V9 Z" fill="#5c341f" />
      <path d="M-12.5 9 V4 C-12.5 2.4, -8.5 2.4, -8.5 4 V9 Z" fill="#5c341f" />
      <path d="M8.5 9 V4 C8.5 2.4, 12.5 2.4, 12.5 4 V9 Z" fill="#5c341f" />
      {/* Stepped terracotta entrance */}
      <rect x="-21" y="8.5" width="42" height="3" fill="#b84c30" />
      {/* Golden Mar Thoma Cross at peak */}
      <path
        d="M0 -45 V-54 M-3.8 -50 H3.8"
        stroke="#e8b84a"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="0" cy="-54.5" r="1.2" fill="#f6d57a" />
      <circle cx="-4" cy="-50" r="1" fill="#f6d57a" />
      <circle cx="4" cy="-50" r="1" fill="#f6d57a" />
    </g>
  );
}

/**
 * Custom editorial icon modeled closely on St. Mary's Mount Syro-Malabar
 * Church, Mannar (from Palai Diocese parish photograph):
 * iconic all-white heritage stepped Kerala Baroque facade, 5 vertical pilaster
 * tiers with fluted square finials, central lattice panel, ornate white portico
 * canopy with balustrade railing & paired columns, terracotta-red plinth steps,
 * and tall white/silver Latin cross.
 */
function StMarysMountChurchIcon({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* Warm terracotta paved forecourt */}
      <ellipse cx="0" cy="12" rx="28" ry="10.5" fill="#d97b54" stroke="#8e4326" strokeWidth="0.9" />
      <path d="M-16 11 L-16 15 M0 10 L0 16 M16 11 L16 15" stroke="#f3c569" strokeWidth="1.1" strokeOpacity="0.8" />
      {/* Outer side stepped pilaster towers */}
      <rect x="-21" y="-22" width="42" height="31" fill="#ffffff" stroke="#8a96a3" strokeWidth="0.8" />
      {/* Fluted stepped finials matching real Baroque silhouette */}
      <rect x="-22" y="-30" width="6" height="9" fill="#f8fafc" stroke="#7c8a96" strokeWidth="0.7" />
      <rect x="16" y="-30" width="6" height="9" fill="#f8fafc" stroke="#7c8a96" strokeWidth="0.7" />
      <rect x="-14" y="-36" width="8" height="15" fill="#ffffff" stroke="#7c8a96" strokeWidth="0.75" />
      <rect x="6" y="-36" width="8" height="15" fill="#ffffff" stroke="#7c8a96" strokeWidth="0.75" />
      <rect x="-7" y="-44" width="14" height="24" fill="#ffffff" stroke="#6f7e8c" strokeWidth="0.85" />
      {/* Peak plinths */}
      <rect x="-20.5" y="-33" width="3" height="3" fill="#e2e8f0" stroke="#7c8a96" strokeWidth="0.5" />
      <rect x="17.5" y="-33" width="3" height="3" fill="#e2e8f0" stroke="#7c8a96" strokeWidth="0.5" />
      <rect x="-11.5" y="-40" width="3.5" height="4" fill="#e2e8f0" stroke="#7c8a96" strokeWidth="0.5" />
      <rect x="8" y="-40" width="3.5" height="4" fill="#e2e8f0" stroke="#7c8a96" strokeWidth="0.5" />
      {/* Central pierced latticework vertical lancet window */}
      <rect x="-3.6" y="-39" width="7.2" height="13" fill="#cbd5e1" stroke="#64748b" strokeWidth="0.6" />
      <path d="M-1.2 -39 V-26 M1.2 -39 V-26 M-3.6 -35 H3.6 M-3.6 -31 H3.6" stroke="#ffffff" strokeWidth="0.65" />
      {/* Facade crest lettering accent */}
      <line x1="-5" y1="-21" x2="5" y2="-21" stroke="#c2a66e" strokeWidth="0.9" />
      {/* Flat forward portico canopy with ornate white balustrade railing */}
      <rect x="-20" y="-7.5" width="40" height="4" fill="#f8fafc" stroke="#7c8a96" strokeWidth="0.75" />
      <rect x="-19" y="-11" width="38" height="3.5" fill="#e2e8f0" stroke="#64748b" strokeWidth="0.55" />
      {/* Paired white columns & recessed dark timber doors */}
      <rect x="-19" y="-3.5" width="38" height="11" fill="#edf2f7" stroke="#94a3b8" strokeWidth="0.6" />
      <rect x="-3.4" y="-1" width="6.8" height="8.5" fill="#4f2d1b" />
      <rect x="-13" y="0" width="4.8" height="7.5" fill="#4f2d1b" />
      <rect x="8.2" y="0" width="4.8" height="7.5" fill="#4f2d1b" />
      {[-17, -7, 7, 17].map((cx) => (
        <rect key={cx} x={cx - 1.2} y="-3.5" width="2.4" height="11" fill="#ffffff" stroke="#8a96a3" strokeWidth="0.55" />
      ))}
      {/* Terracotta-red base plinth & steps */}
      <rect x="-21" y="7.5" width="42" height="3.8" fill="#a83226" stroke="#6f1f17" strokeWidth="0.6" />
      {/* Tall white/silver Latin cross */}
      <path d="M0 -44 V-55 M-4 -50.5 H4" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M0 -44 V-55 M-4 -50.5 H4" stroke="#475569" strokeWidth="1" strokeLinecap="round" />
    </g>
  );
}

function KeralaHomeIcon({
  x,
  y,
  variant,
}: {
  x: number;
  y: number;
  variant: "groom" | "bride";
}) {
  const roof = variant === "groom" ? "#c2553a" : "#b84f60";
  const roofDark = variant === "groom" ? "#7a2c19" : "#732836";
  const trim = variant === "groom" ? "#4e7a48" : "#c2924c";
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="8" rx="22" ry="8" fill="#3a6139" fillOpacity="0.18" />
      {/* Garden hedge tufts */}
      <circle cx="-17" cy="5" r="4.5" fill="#4d934e" />
      <circle cx="17" cy="5" r="4.5" fill="#4d934e" />
      {/* Cream Kerala home walls */}
      <rect x="-14" y="-4" width="28" height="12" fill="#fffaf0" stroke="#8c7a62" strokeWidth="0.8" />
      {/* Warm lit veranda doorway & windows */}
      <rect x="-3.5" y="0" width="7" height="8" rx="0.6" fill="#6b3d22" />
      <rect x="-11" y="0.5" width="4.5" height="4.5" fill="#fde68a" stroke="#8a6c40" strokeWidth="0.6" />
      <rect x="6.5" y="0.5" width="4.5" height="4.5" fill="#fde68a" stroke="#8a6c40" strokeWidth="0.6" />
      {/* Veranda columns */}
      <line x1="-13.5" y1="-4" x2="-13.5" y2="8" stroke={trim} strokeWidth="1.2" />
      <line x1="13.5" y1="-4" x2="13.5" y2="8" stroke={trim} strokeWidth="1.2" />
      {/* Pitched terracotta tiled gable roof */}
      <polygon points="-19,-3 0,-18 19,-3" fill={roof} stroke={roofDark} strokeWidth="0.9" />
      <path d="M-12,-8 H12 M-6,-13 H6" stroke="#f7d3a3" strokeOpacity="0.45" strokeWidth="0.65" />
      <polygon points="-4,-11 0,-16 4,-11" fill="#fffaf0" stroke={roofDark} strokeWidth="0.55" />
      {/* Small heart/star accent at ridge for warmth */}
      <circle cx="0" cy="-19.5" r="2.2" fill={trim} stroke="#ffffff" strokeWidth="0.7" />
    </g>
  );
}

function MiniHallIllustration({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="8" rx="22" ry="8" fill="#466941" fillOpacity="0.16" />
      <rect x="-15" y="-3" width="30" height="10" fill="#fff9ef" stroke="#8c7a62" strokeWidth="0.8" />
      {[-10, -3.5, 3.5, 10].map((px) => (
        <line key={px} x1={px} y1="-3" x2={px} y2="7" stroke="#8f5437" strokeWidth="1.3" />
      ))}
      <polygon points="-19,-3 0,-14.5 19,-3" fill="#d9724e" stroke="#873e25" strokeWidth="0.85" />
      {/* Festive golden bunting hint */}
      <path d="M-14 -1 Q0 3 14 -1" stroke="#eab308" strokeWidth="0.9" strokeDasharray="2 2" fill="none" />
    </g>
  );
}

function getRouteSampleTransform(pathD: string | null, fraction = 0): string {
  if (!pathD) return "translate(-100 -100)";
  const matches = Array.from(pathD.matchAll(/([-\d.]+)[,\s]+([-\d.]+)/g)).map((m) => [
    Number(m[1]),
    Number(m[2]),
  ]);
  if (matches.length < 2) {
    const p0 = matches[0];
    return p0 ? `translate(${p0[0]} ${p0[1]})` : "translate(-100 -100)";
  }
  const idx = Math.max(0, Math.min(matches.length - 2, Math.floor((matches.length - 1) * fraction)));
  const a = matches[idx]!;
  const b = matches[idx + 1]!;
  const angle = (Math.atan2(b[1]! - a[1]!, b[0]! - a[0]!) * 180) / Math.PI;
  return `translate(${a[0]!.toFixed(1)} ${a[1]!.toFixed(1)}) rotate(${angle.toFixed(1)})`;
}

/**
 * Illustrated top-down Kerala wedding car SVG (ivory/burgundy sedan with
 * subtle marigold/gold bonnet ribbon and soft headlight beams).
 */
function AnimatedCarGraphic({
  activeRoutePathD,
  playing,
  reducedMotion,
}: {
  activeRoutePathD: string | null;
  playing: boolean;
  reducedMotion: boolean;
}) {
  const pathRef = useRef<SVGPathElement>(null);
  const carGroupRef = useRef<SVGGElement>(null);
  const initialTransform = getRouteSampleTransform(activeRoutePathD, playing && !reducedMotion ? 0 : 0.42);

  useEffect(() => {
    const pathEl = pathRef.current;
    const carEl = carGroupRef.current;
    if (!pathEl || !carEl || !activeRoutePathD) return;
    if (typeof pathEl.getTotalLength !== "function") return;

    const totalLen = pathEl.getTotalLength();
    if (totalLen < 2) return;

    const placeAt = (dist: number) => {
      const clamped = Math.max(0, Math.min(totalLen, dist));
      const p = pathEl.getPointAtLength(clamped);
      const ahead = pathEl.getPointAtLength(Math.min(totalLen, clamped + 4));
      const behind = pathEl.getPointAtLength(Math.max(0, clamped - 4));
      const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
      carEl.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
    };

    if (reducedMotion || !playing) {
      placeAt(totalLen * 0.42);
      return;
    }

    let rafId = 0;
    const durationMs = Math.max(4800, Math.min(9500, totalLen * 14));
    let startTs = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTs;
      const t = (elapsed % durationMs) / durationMs;
      // Gentle ease-in-out cruise along the road with short dwell at start/end
      const smooth = t < 0.08 ? 0 : t > 0.92 ? 1 : (t - 0.08) / 0.84;
      placeAt(smooth * totalLen);
      rafId = window.requestAnimationFrame(tick);
    };

    placeAt(0);
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      startTs = 0;
    };
  }, [activeRoutePathD, playing, reducedMotion]);

  if (!activeRoutePathD) return null;

  return (
    <g aria-hidden="true">
      {/* Hidden geometry sampler path locked 1:1 with the real OSRM road route */}
      <path ref={pathRef} d={activeRoutePathD} fill="none" stroke="none" />
      <g ref={carGroupRef} transform={initialTransform}>
        {/* Soft headlight beam cone */}
        <polygon points="13,-5 32,-13 32,13 13,5" fill="#fef08a" fillOpacity="0.34" />
        {/* Ground shadow */}
        <rect x="-13" y="-6.5" width="26" height="14.5" rx="4.5" fill="#181916" fillOpacity="0.28" transform="translate(0 1.5)" />
        {/* Car body (luxury ivory-champagne wedding car) */}
        <rect x="-13" y="-6.5" width="26" height="13" rx="4.2" fill="#fffaf0" stroke="#7c2d12" strokeWidth="1.2" />
        {/* Dark tinted windshield & rear glass */}
        <path d="M-2 -4.8 H4.5 L6.5 -3.6 V3.6 L4.5 4.8 H-2 Z" fill="#1e293b" fillOpacity="0.82" />
        <path d="M-9 -4.3 H-5.5 L-4.5 -3.2 V3.2 L-5.5 4.3 H-9 Z" fill="#1e293b" fillOpacity="0.72" />
        {/* Car roof */}
        <rect x="-5.5" y="-4" width="6.5" height="8" rx="1.6" fill="#fef3c7" stroke="#c2a66e" strokeWidth="0.6" />
        {/* Wedding bonnet floral V-ribbon */}
        <path d="M6.8 -4.8 L12.2 0 L6.8 4.8" stroke="#be123c" strokeWidth="1.2" fill="none" />
        <circle cx="10.2" cy="0" r="1.4" fill="#eab308" />
        {/* Warm headlights & ruby tail lights */}
        <rect x="11.5" y="-5" width="1.8" height="3" rx="0.6" fill="#fef08a" />
        <rect x="11.5" y="2" width="1.8" height="3" rx="0.6" fill="#fef08a" />
        <rect x="-13.2" y="-5" width="1.5" height="2.8" rx="0.5" fill="#dc2626" />
        <rect x="-13.2" y="2.2" width="1.5" height="2.8" rx="0.5" fill="#dc2626" />
      </g>
    </g>
  );
}

function getRoadStyle(kind: string) {
  switch (kind) {
    case "primary":
    case "trunk":
      return { casing: 17, fill: 12.2, casingColor: "#d99b3d", fillColor: "#fffdf7", centerDash: true };
    case "secondary":
    case "tertiary":
      return { casing: 11.2, fill: 7.8, casingColor: "#cdb187", fillColor: "#fffcf5", centerDash: false };
    case "unclassified":
      return { casing: 8.2, fill: 5.5, casingColor: "#c5bcab", fillColor: "#fcfaf3", centerDash: false };
    case "residential":
    case "living_street":
      return { casing: 6.8, fill: 4.3, casingColor: "#ccc3b2", fillColor: "#faf7f0", centerDash: false };
    default:
      return { casing: 5.2, fill: 3.3, casingColor: "#d6cdbc", fillColor: "#f7f4ec", centerDash: false };
  }
}

function CompassRose() {
  return (
    <g transform="translate(64 568)" opacity="0.95" aria-hidden="true">
      <circle cx="0" cy="0" r="26" fill="#fffdf8" fillOpacity="0.93" stroke="#b88d44" strokeWidth="1.1" />
      <polygon points="0,-18 3.6,0 0,18 -3.6,0" fill="#2d6a4f" />
      <polygon points="-18,0 0,-3.6 18,0 0,3.6" fill="#d4a04a" />
      <polygon points="0,-18 3.6,0 0,0" fill="#1b4332" />
      <circle cx="0" cy="0" r="2.4" fill="#fffdf8" stroke="#7a5320" strokeWidth="0.9" />
      <text
        x="0"
        y="-30"
        textAnchor="middle"
        fontSize="10"
        letterSpacing="1.6"
        fill="#7a5320"
        style={{ fontFamily: "var(--font-serif)", fontWeight: 700 }}
      >
        N
      </text>
    </g>
  );
}

function MetricScaleBar({ pxPer100Meters }: { pxPer100Meters: number }) {
  const w100 = pxPer100Meters;
  const w200 = w100 * 2;
  return (
    <g transform="translate(108 578)" opacity="0.94" aria-hidden="true">
      <rect
        x="-8"
        y="-16"
        width={w200 + 26}
        height="30"
        rx="3"
        fill="#fffdf8"
        fillOpacity="0.92"
        stroke="#b88d44"
        strokeOpacity="0.55"
        strokeWidth="0.85"
      />
      <rect x="0" y="-2" width={w100} height="4.8" fill="#2d6a4f" />
      <rect x={w100} y="-2" width={w100} height="4.8" fill="#fffdf8" stroke="#2d6a4f" strokeWidth="0.9" />
      <g fill="#374151" fontSize="8.5" style={{ fontFamily: "var(--font-sans)", letterSpacing: "0.06em" }}>
        <text x="0" y="-6" textAnchor="start">0</text>
        <text x={w100} y="-6" textAnchor="middle">100m</text>
        <text x={w200} y="-6" textAnchor="end">200m</text>
      </g>
    </g>
  );
}

export interface KeralaIllustratedMapArtProps {
  config: AtlasMapConfig;
  routes: readonly RouteConnection[];
  venues: readonly VenueLocation[];
  showRoutes: boolean;
  activeRouteId: string;
  carPlaying: boolean;
  activeVenueId?: string | null;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Vibrant, true-scale (1:1 conformal) editorial Kerala illustrated atlas built
 * from real OpenStreetMap roads, waterways, paddy fields, buildings, and OSRM
 * driving routes — supporting both Wedding (Kothanalloor) and Engagement (Mannar).
 */
export function KeralaIllustratedMapArt({
  config,
  routes,
  venues,
  showRoutes,
  activeRouteId,
  carPlaying,
  activeVenueId,
  reducedMotion = false,
  className,
}: KeralaIllustratedMapArtProps) {
  const venueIds = new Set(venues.map((v) => v.id));
  const activeRoute = routes.find((r) => r.id === activeRouteId) ?? routes[0] ?? null;

  const roadOrder: Record<string, number> = {
    service: 1,
    living_street: 1,
    residential: 2,
    unclassified: 3,
    tertiary: 4,
    secondary: 5,
    primary: 6,
    trunk: 6,
  };
  const sortedRoads = [...config.roads].sort(
    (a, b) => (roadOrder[a.kind] ?? 1) - (roadOrder[b.kind] ?? 1),
  );

  const hasChurch = venues.some((v) => v.category === "church");
  const hasHall = Boolean(config.hallCoords && venueIds.has("reception"));
  const hasHome = venues.some((v) => v.category === "home");
  const hasJunction = venues.some((v) => v.category === "transit");
  const clipId = `map-folio-clip-${config.key}`;
  const bgId = `atlas-ground-${config.key}`;

  return (
    <svg
      viewBox="0 0 1000 640"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={config.ariaLabel}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="14" y="14" width="972" height="612" rx="3" />
        </clipPath>
        <linearGradient id={bgId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e8f1dd" />
          <stop offset="45%" stopColor="#f2eed9" />
          <stop offset="100%" stopColor="#dbead0" />
        </linearGradient>
      </defs>

      {/* Sunlit Kerala botanical base canvas */}
      <rect width="1000" height="640" fill={`url(#${bgId})`} />

      <g clipPath={`url(#${clipId})`}>
        {/* Vibrant watercolor landscape washes */}
        <ellipse cx="170" cy="175" rx="235" ry="155" fill="#bddaa8" opacity="0.52" />
        <ellipse cx="830" cy="145" rx="225" ry="155" fill="#b4d6a3" opacity="0.48" />
        <ellipse cx="770" cy="545" rx="240" ry="145" fill="#c1deac" opacity="0.46" />
        <ellipse cx="315" cy="495" rx="195" ry="140" fill="#cde3b7" opacity="0.44" />
        <ellipse cx="520" cy="240" rx="190" ry="125" fill="#f7eed1" opacity="0.45" />

        {/* Real OSM landuse polygons (paddy, wetlands, water bodies, religious grounds) */}
        <g>
          {config.areas.map((a) => {
            if (a.kind === "water") {
              return (
                <path
                  key={`area-${a.id}`}
                  d={a.d}
                  fill="#66b8d4"
                  stroke="#3b8aa8"
                  strokeWidth="1.2"
                />
              );
            }
            if (a.kind === "paddy") {
              return (
                <path
                  key={`area-${a.id}`}
                  d={a.d}
                  fill="#9ed17f"
                  fillOpacity="0.62"
                  stroke="#68a14d"
                  strokeWidth="0.9"
                />
              );
            }
            if (a.kind === "religious") {
              return (
                <path
                  key={`area-${a.id}`}
                  d={a.d}
                  fill="#f8e8c8"
                  fillOpacity="0.88"
                  stroke="#c99e57"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              );
            }
            return (
              <path
                key={`area-${a.id}`}
                d={a.d}
                fill="#ede7d3"
                fillOpacity="0.52"
                stroke="#d6cbb0"
                strokeWidth="0.7"
              />
            );
          })}
        </g>

        {/* Warm parish compound halo around church (+ hall) */}
        <ellipse
          cx={config.hallCoords ? (config.churchCoords.x + config.hallCoords.x) / 2 : config.churchCoords.x}
          cy={config.hallCoords ? (config.churchCoords.y + config.hallCoords.y) / 2 : config.churchCoords.y}
          rx={config.hallCoords ? 68 : 48}
          ry={config.hallCoords ? 44 : 38}
          fill="#f9ebd0"
          fillOpacity="0.78"
          stroke="#c99e57"
          strokeOpacity="0.55"
          strokeWidth="1.1"
          strokeDasharray="4 4"
        />

        {/* Delicate golden cartographic graticule */}
        <g stroke="#a38a55" strokeOpacity="0.11" strokeWidth="0.7">
          {[200, 400, 600, 800].map((gx) => (
            <line key={`gx-${gx}`} x1={gx} y1="14" x2={gx} y2="626" />
          ))}
          {[160, 320, 480].map((gy) => (
            <line key={`gy-${gy}`} x1="14" y1={gy} x2="986" y2={gy} />
          ))}
        </g>

        {/* Real OSM Waterways — vibrant cerulean blue with subtle flowing ripple animation */}
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          {config.waterways.map((w) => (
            <g key={`water-${w.id}`}>
              <path d={w.d} stroke="#3c8fb0" strokeWidth={w.kind === "canal" ? 14 : 8.5} />
              <path d={w.d} stroke="#73c6e3" strokeWidth={w.kind === "canal" ? 10 : 5.6} />
              {!reducedMotion ? (
                <path
                  d={w.d}
                  stroke="#e0f7ff"
                  strokeOpacity="0.65"
                  strokeWidth={w.kind === "canal" ? 1.8 : 1.1}
                  className="map-water-flow"
                />
              ) : null}
            </g>
          ))}
        </g>

        {/* Real OSM Railways */}
        {config.railways.map((r) => (
          <g key={`rail-${r.id}`} fill="none">
            <path d={r.d} stroke="#6b6357" strokeWidth="2.6" />
            <path d={r.d} stroke="#faf6ee" strokeWidth="1.1" strokeDasharray="5 5" />
          </g>
        ))}

        {/* Real OSM Building Footprints — warm Kerala terracotta tiled roofs */}
        <g>
          {config.buildings.map((b) => {
            const fill =
              b.kind === "church"
                ? "#e06d53"
                : b.kind === "school"
                  ? "#e0a95f"
                  : b.kind === "hall"
                    ? "#de8462"
                    : "#cf7a5b";
            const stroke = b.kind === "school" ? "#926120" : "#88432d";
            return (
              <path
                key={`bld-${b.id}`}
                d={b.d}
                fill={fill}
                fillOpacity="0.88"
                stroke={stroke}
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
            );
          })}
        </g>

        {/* Real OSM Road Casings */}
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          {sortedRoads.map((road) => {
            const st = getRoadStyle(road.kind);
            return (
              <path key={`rc-${road.id}`} d={road.d} stroke={st.casingColor} strokeWidth={st.casing} />
            );
          })}
        </g>

        {/* Real OSM Road Inner Beds */}
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          {sortedRoads.map((road) => {
            const st = getRoadStyle(road.kind);
            return (
              <g key={`rf-${road.id}`}>
                <path d={road.d} stroke={st.fillColor} strokeWidth={st.fill} />
                {st.centerDash ? (
                  <path
                    d={road.d}
                    stroke="#d97706"
                    strokeOpacity="0.72"
                    strokeWidth="1.2"
                    strokeDasharray="11 9"
                  />
                ) : null}
              </g>
            );
          })}
        </g>

        {/* Lush Tropical Canopy Clusters & Swaying Coconut Palms */}
        {config.canopies.map((c, i) => (
          <TropicalCanopy key={`can-${i}`} x={c.x} y={c.y} scale={c.scale} />
        ))}
        {config.palms.map((p, i) => (
          <CoconutPalm
            key={`palm-${i}`}
            x={p.x}
            y={p.y}
            scale={p.scale}
            lean={p.lean}
            delay={p.delay}
            reducedMotion={reducedMotion}
          />
        ))}

        {/* Verified Cartographic Road Labels */}
        <g
          fontWeight="600"
          fill="#4a3e2d"
          stroke="#fffdf8"
          strokeWidth="3.2"
          paintOrder="stroke"
          style={{ fontFamily: "var(--font-sans)", letterSpacing: "0.13em" }}
        >
          {config.roadLabels.map((rl) => (
            <text
              key={rl.text + rl.x}
              fontSize={rl.size ?? 8.6}
              transform={`translate(${rl.x} ${rl.y}) rotate(${rl.rotate})`}
            >
              {rl.text}
            </text>
          ))}
        </g>

        {/* Verified Secondary Nearby OSM Landmarks */}
        <g fontSize="8.3" fill="#374151" style={{ fontFamily: "var(--font-sans)", fontWeight: 500 }}>
          {config.secondaryPois.map((poi) => (
            <g key={poi.label}>
              <circle cx={poi.x} cy={poi.y} r="3.4" fill={poi.color ?? "#5c6650"} stroke="#ffffff" strokeWidth="1.1" />
              <text
                x={poi.x + (poi.dx ?? 0)}
                y={poi.y + (poi.dy ?? 12)}
                textAnchor={poi.align ?? "middle"}
                stroke="#fffdf8"
                strokeWidth="3"
                paintOrder="stroke"
              >
                {poi.label}
              </text>
            </g>
          ))}
        </g>

        {/* Optional short dashed unmapped driveway link to Bride's Home */}
        {showRoutes && config.drivewayAccessPath ? (
          <path
            d={config.drivewayAccessPath}
            stroke="#be123c"
            strokeWidth="2.4"
            strokeDasharray="3 4"
            strokeLinecap="round"
            opacity="0.82"
            fill="none"
          />
        ) : null}

        {/* Vibrant GSAP-Animated Real OSRM Driving Routes */}
        {showRoutes ? (
          <g data-route-layer>
            {routes.map((route) => {
              const isSelectedRoute = route.id === activeRoute?.id;
              const isHomeRoute = route.toId.includes("home");
              const isHighlighted =
                isSelectedRoute ||
                activeVenueId === route.fromId ||
                activeVenueId === route.toId;
              const lineColor = isSelectedRoute
                ? "#b45309"
                : isHomeRoute
                  ? "#be123c"
                  : "#15803d";
              const haloColor = isSelectedRoute
                ? "#fbbf24"
                : isHomeRoute
                  ? "#fda4af"
                  : "#86efac";

              return (
                <g key={route.id}>
                  <path
                    d={route.pathD}
                    stroke={haloColor}
                    strokeOpacity={isSelectedRoute ? 0.56 : 0.28}
                    strokeWidth={isSelectedRoute ? 11 : 7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                  <path
                    data-route-path={route.id}
                    d={route.pathD}
                    stroke={lineColor}
                    strokeWidth={isSelectedRoute ? 3.8 : 2.5}
                    strokeDasharray={isSelectedRoute ? "10 6" : "5 5"}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={isHighlighted ? 1 : 0.72}
                    fill="none"
                  />
                  {route.distanceLabel && (isSelectedRoute || route.kind === "primary") ? (
                    <g transform={`translate(${route.labelX} ${route.labelY})`}>
                      <rect
                        x="-72"
                        y="-12"
                        width="144"
                        height="21"
                        rx="10.5"
                        fill={isSelectedRoute ? "#181916" : "#fffdf8"}
                        fillOpacity="0.94"
                        stroke={lineColor}
                        strokeWidth={isSelectedRoute ? 1.2 : 0.9}
                      />
                      <text
                        x="0"
                        y="1.8"
                        textAnchor="middle"
                        fontSize="8.1"
                        letterSpacing="0.09em"
                        fill={isSelectedRoute ? "#fef3c7" : "#181916"}
                        style={{ fontFamily: "var(--font-sans)", fontWeight: 600 }}
                      >
                        {route.distanceLabel.toUpperCase()}
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}

            {/* Animated Wedding Car Gliding Along the Active Real Road Route */}
            <AnimatedCarGraphic
              activeRoutePathD={activeRoute?.pathD ?? null}
              playing={carPlaying}
              reducedMotion={reducedMotion}
            />
          </g>
        ) : null}

        {/* Custom Architectural Landmarks at True Verified GPS Coordinates */}
        {hasJunction ? (
          <g transform={`translate(${config.junctionCoords.x} ${config.junctionCoords.y})`}>
            <circle r="12" fill="#fffdf8" stroke="#d97706" strokeWidth="2.4" />
            <polygon points="0,-6.5 6.5,0 0,6.5 -6.5,0" fill="#d97706" />
          </g>
        ) : null}
        {hasChurch ? (
          config.key === "wedding" ? (
            <StThomasMountChurchIcon x={config.churchCoords.x} y={config.churchCoords.y} />
          ) : (
            <StMarysMountChurchIcon x={config.churchCoords.x} y={config.churchCoords.y} />
          )
        ) : null}
        {hasHall && config.hallCoords ? (
          <MiniHallIllustration x={config.hallCoords.x} y={config.hallCoords.y} />
        ) : null}
        {hasHome ? (
          <KeralaHomeIcon
            x={config.homeCoords.x}
            y={config.homeCoords.y}
            variant={config.homeVariant}
          />
        ) : null}

        {/* Soft Translucent Sunlight Clouds drifting across corners */}
        {!reducedMotion ? (
          <g opacity="0.32" pointerEvents="none" aria-hidden="true">
            <g className="map-cloud-drift" transform="translate(810 42)">
              <ellipse cx="0" cy="0" rx="28" ry="10" fill="#ffffff" />
              <ellipse cx="-14" cy="4" rx="18" ry="7" fill="#ffffff" />
              <ellipse cx="16" cy="4" rx="16" ry="7" fill="#ffffff" />
            </g>
            <g className="map-cloud-drift" style={{ animationDelay: "-8s" }} transform="translate(150 96)">
              <ellipse cx="0" cy="0" rx="24" ry="8.5" fill="#ffffff" />
              <ellipse cx="14" cy="3.5" rx="15" ry="6" fill="#ffffff" />
            </g>
          </g>
        ) : null}

        {/* Delicate Leader Stems connecting offset medallion pins to exact GPS anchors */}
        <g stroke="#7a5320" strokeOpacity="0.72" strokeWidth="1.2" strokeDasharray="3 3">
          {venues.map((v) => (
            <line key={`stem-${v.id}`} x1={v.svgX} y1={v.svgY} x2={v.pinX} y2={v.pinY} />
          ))}
        </g>
      </g>

      {/* Heirloom Folio Double Border */}
      <rect
        x="14"
        y="14"
        width="972"
        height="612"
        rx="3"
        stroke="#b88d44"
        strokeOpacity="0.72"
        strokeWidth="1.6"
      />
      <rect
        x="20"
        y="20"
        width="960"
        height="600"
        rx="2"
        stroke="#c2a66e"
        strokeOpacity="0.36"
        strokeWidth="0.85"
      />

      {/* Editorial Area Cartouche */}
      <g transform="translate(34 34)" aria-hidden="true">
        <rect
          width="284"
          height="54"
          rx="3"
          fill="#fffdf8"
          fillOpacity="0.94"
          stroke="#b88d44"
          strokeOpacity="0.65"
          strokeWidth="1"
        />
        <text
          x="14"
          y="24"
          fontSize="15.5"
          fill="#181916"
          style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.02em", fontWeight: 600 }}
        >
          {config.cartoucheTitle}
        </text>
        <text
          x="14"
          y="41"
          fontSize="7.9"
          fill="#7a5320"
          style={{ fontFamily: "var(--font-sans)", letterSpacing: "0.14em", fontWeight: 600 }}
        >
          {config.cartoucheSubtitle}
        </text>
      </g>

      <CompassRose />
      <MetricScaleBar pxPer100Meters={config.pxPer100Meters} />

      {/* Required OpenStreetMap ODbL attribution */}
      <text
        x="972"
        y="614"
        textAnchor="end"
        fontSize="8.5"
        fill="#374151"
        stroke="#fffdf8"
        strokeWidth="2.6"
        paintOrder="stroke"
        style={{ fontFamily: "var(--font-sans)" }}
      >
        {config.attribution}
      </text>
    </svg>
  );
}
