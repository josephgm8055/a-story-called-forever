import type { RouteConnection, VenueLocation } from "@/config/venues.placeholders";
import {
  KOTHANALLOOR_MAP_META,
  REAL_BUILDINGS,
  REAL_LANDMARKS,
  REAL_RAILWAYS,
  REAL_ROADS,
  REAL_WATERWAYS,
} from "@/config/kothanalloor-map-data";

function CoconutPalm({ x, y, scale = 1, lean = 1 }: { x: number; y: number; scale?: number; lean?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale * lean} ${scale})`} opacity="0.72">
      <ellipse cx="6" cy="1.5" rx="7" ry="2.2" fill="#5c6650" fillOpacity="0.16" />
      <path d="M0 0 C1 -9, 4 -18, 8 -26" stroke="#7b6d58" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <g transform="translate(8 -26)" stroke="#4f5b43" strokeWidth="1.05" fill="none">
        <path d="M0 0 C-7 -4, -12 -2, -16 3" />
        <path d="M0 0 C-5 -8, -11 -9, -15 -6" />
        <path d="M0 0 C-1 -9, 4 -13, 9 -11" />
        <path d="M0 0 C6 -6, 12 -6, 16 -2" />
        <path d="M0 0 C8 -1, 12 4, 13 9" />
      </g>
    </g>
  );
}

function OliveCluster({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity="0.62">
      <circle cx="-6" cy="-1" r="7.5" fill="#95a087" />
      <circle cx="5" cy="-3" r="8" fill="#828e73" />
      <circle cx="0" cy="-7" r="8.5" fill="#a2ac95" />
    </g>
  );
}

function MiniChurchIllustration({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="8" rx="22" ry="9" fill="#ebe2d1" stroke="#b9a98e" strokeWidth="0.8" />
      {/* Tiny terracotta nave */}
      <polygon points="-14,-8 5,-16 17,-8 17,5 -14,5" fill="#b48367" stroke="#74513c" strokeWidth="0.7" />
      {/* Stepped whitewashed Syro-Malabar gable facade */}
      <path
        d="M-12 7 V-10 Q-12 -14 -8 -15 Q-5 -21 0 -24 Q5 -21 8 -15 Q12 -14 12 -10 V7 Z"
        fill="#fcfaf4"
        stroke="#7e6f58"
        strokeWidth="0.9"
      />
      <line x1="-11" y1="-9" x2="11" y2="-9" stroke="#c2a66e" strokeWidth="0.65" />
      <path d="M-3 7 V1 C-3 -2, 3 -2, 3 1 V7 Z" fill="#5b4836" />
      <path d="M0 -24 V-32 M-3 -28.5 H3" stroke="#7a6332" strokeWidth="1.2" strokeLinecap="round" />
      {/* Courtyard granite cross */}
      <path d="M-17 7 V-2 M-19.5 1 H-14.5" stroke="#736a5c" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

function MiniHallIllustration({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="7" rx="21" ry="8" fill="#eae2d2" stroke="#b9a98e" strokeWidth="0.75" />
      <rect x="-14" y="-3" width="28" height="9" fill="#f7f2e8" stroke="#8d7e67" strokeWidth="0.7" />
      {[-9, -3, 3, 9].map((px) => (
        <line key={px} x1={px} y1="-3" x2={px} y2="6" stroke="#6f553f" strokeWidth="1.1" />
      ))}
      <polygon points="-18,-3 0,-14 18,-3" fill="#be8d70" stroke="#78543f" strokeWidth="0.8" />
    </g>
  );
}

function getRoadStyle(kind: string) {
  switch (kind) {
    case "primary":
    case "trunk":
      return { casing: 16, fill: 11.5, casingColor: "#beaa89", fillColor: "#fffdf8", centerDash: true };
    case "secondary":
    case "tertiary":
      return { casing: 10.5, fill: 7.4, casingColor: "#cbbca3", fillColor: "#fcf9f2", centerDash: false };
    case "unclassified":
      return { casing: 7.8, fill: 5.2, casingColor: "#d3c6af", fillColor: "#faf6ee", centerDash: false };
    case "residential":
    case "living_street":
      return { casing: 6.4, fill: 4.1, casingColor: "#d8ccb7", fillColor: "#f9f5ec", centerDash: false };
    default:
      return { casing: 5.2, fill: 3.3, casingColor: "#dcd0bc", fillColor: "#f7f3ea", centerDash: false };
  }
}

function CompassRose() {
  return (
    <g transform="translate(64 568)" opacity="0.92" aria-hidden="true">
      <circle cx="0" cy="0" r="26" fill="#f8f5ef" fillOpacity="0.9" stroke="#c2a66e" strokeWidth="0.9" />
      <polygon points="0,-18 3.2,0 0,18 -3.2,0" fill="#5c6650" fillOpacity="0.78" />
      <polygon points="-18,0 0,-3.2 18,0 0,3.2" fill="#c2a66e" fillOpacity="0.8" />
      <polygon points="0,-18 3.2,0 0,0" fill="#434d39" />
      <circle cx="0" cy="0" r="2.2" fill="#f8f5ef" stroke="#7a6332" strokeWidth="0.8" />
      <text
        x="0"
        y="-30"
        textAnchor="middle"
        fontSize="10"
        letterSpacing="1.6"
        fill="#7a6332"
        style={{ fontFamily: "var(--font-serif)", fontWeight: 600 }}
      >
        N
      </text>
    </g>
  );
}

function MetricScaleBar() {
  const w100 = KOTHANALLOOR_MAP_META.pxPer100Meters;
  const w200 = w100 * 2;
  return (
    <g transform="translate(110 578)" opacity="0.92" aria-hidden="true">
      <rect
        x="-8"
        y="-16"
        width={w200 + 26}
        height="30"
        rx="2"
        fill="#f8f5ef"
        fillOpacity="0.88"
        stroke="#c2a66e"
        strokeOpacity="0.45"
        strokeWidth="0.7"
      />
      <rect x="0" y="-2" width={w100} height="4.5" fill="#5c6650" />
      <rect x={w100} y="-2" width={w100} height="4.5" fill="#f8f5ef" stroke="#5c6650" strokeWidth="0.8" />
      <g
        fill="#565249"
        fontSize="8.5"
        style={{ fontFamily: "var(--font-sans)", letterSpacing: "0.06em" }}
      >
        <text x="0" y="-6" textAnchor="start">0</text>
        <text x={w100} y="-6" textAnchor="middle">100m</text>
        <text x={w200} y="-6" textAnchor="end">200m</text>
      </g>
    </g>
  );
}

export interface KeralaIllustratedMapArtProps {
  routes: readonly RouteConnection[];
  venues: readonly VenueLocation[];
  showRoutes: boolean;
  activeVenueId?: string | null;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Realistic, true-scale (1:1 conformal) illustrated editorial area map of
 * Kothanalloor / Nambiyakulam / Kanakkary, Kerala built directly from
 * OpenStreetMap (ODbL) roads, waterways, buildings, and OSRM route geometry.
 */
export function KeralaIllustratedMapArt({
  routes,
  venues,
  showRoutes,
  activeVenueId,
  reducedMotion = false,
  className,
}: KeralaIllustratedMapArtProps) {
  const venueIds = new Set(venues.map((v) => v.id));

  // Draw secondary roads first, then tertiary, then SH-15 primary on top for crisp junctions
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
  const sortedRoads = [...REAL_ROADS].sort(
    (a, b) => (roadOrder[a.kind] ?? 1) - (roadOrder[b.kind] ?? 1),
  );

  return (
    <svg
      viewBox="0 0 1000 640"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="True-scale illustrated area map of Kothanalloor and Nambiyakulam Junction showing Ettumanoor-Ernakulam Road SH-15, the real driving route to St. Thomas Mount Syro-Malabar Catholic Church, and St. Thomas Mount Parish Hall"
    >
      <defs>
        <clipPath id="map-folio-clip">
          <rect x="14" y="14" width="972" height="612" rx="2" />
        </clipPath>
        <linearGradient id="atlas-parchment" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f5f0e6" />
          <stop offset="55%" stopColor="#eee6d7" />
          <stop offset="100%" stopColor="#e6ddcb" />
        </linearGradient>
      </defs>

      {/* Outer parchment */}
      <rect width="1000" height="640" fill="url(#atlas-parchment)" />

      <g clipPath="url(#map-folio-clip)">
        {/* Subtle organic botanical washes */}
        <ellipse cx="180" cy="180" rx="220" ry="150" fill="#d9e0cf" opacity="0.45" />
        <ellipse cx="820" cy="150" rx="210" ry="150" fill="#d4dcc8" opacity="0.42" />
        <ellipse cx="760" cy="540" rx="230" ry="140" fill="#d8dfce" opacity="0.4" />
        <ellipse cx="320" cy="490" rx="180" ry="130" fill="#dde2d3" opacity="0.38" />

        {/* Subtle parish compound highlight ground tint around church & hall */}
        <ellipse
          cx={(REAL_LANDMARKS.church.x + REAL_LANDMARKS.hall.x) / 2}
          cy={(REAL_LANDMARKS.church.y + REAL_LANDMARKS.hall.y) / 2}
          rx="62"
          ry="40"
          fill="#e7ddc8"
          stroke="#c2a66e"
          strokeOpacity="0.42"
          strokeWidth="1"
          strokeDasharray="3 4"
        />

        {/* Delicate cartographic graticule */}
        <g stroke="#c2a66e" strokeOpacity="0.1" strokeWidth="0.7">
          {[200, 400, 600, 800].map((gx) => (
            <line key={`gx-${gx}`} x1={gx} y1="14" x2={gx} y2="626" />
          ))}
          {[160, 320, 480].map((gy) => (
            <line key={`gy-${gy}`} x1="14" y1={gy} x2="986" y2={gy} />
          ))}
        </g>

        {/* Real OpenStreetMap waterways (streams & canal) */}
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          {REAL_WATERWAYS.map((w) => (
            <g key={`water-${w.id}`}>
              <path
                d={w.d}
                stroke="#9eb0a8"
                strokeWidth={w.kind === "canal" ? 13 : 8}
              />
              <path
                d={w.d}
                stroke="#c7d4cf"
                strokeWidth={w.kind === "canal" ? 9.5 : 5.5}
              />
            </g>
          ))}
        </g>

        {/* Real OpenStreetMap railway tracks */}
        {REAL_RAILWAYS.map((r) => (
          <g key={`rail-${r.id}`} fill="none">
            <path d={r.d} stroke="#827868" strokeWidth="2.8" />
            <path d={r.d} stroke="#f5f0e6" strokeWidth="1.2" strokeDasharray="5 5" />
          </g>
        ))}

        {/* Real OpenStreetMap building footprints */}
        <g>
          {REAL_BUILDINGS.map((b) => (
            <path
              key={`bld-${b.id}`}
              d={b.d}
              fill={b.kind === "school" ? "#dfd6c4" : "#e8dfce"}
              stroke="#a8977e"
              strokeWidth="0.85"
              strokeLinejoin="round"
            />
          ))}
        </g>

        {/* Real OpenStreetMap road casings */}
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          {sortedRoads.map((road) => {
            const st = getRoadStyle(road.kind);
            return (
              <path
                key={`rc-${road.id}`}
                d={road.d}
                stroke={st.casingColor}
                strokeWidth={st.casing}
              />
            );
          })}
        </g>

        {/* Real OpenStreetMap road inner beds */}
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          {sortedRoads.map((road) => {
            const st = getRoadStyle(road.kind);
            return (
              <g key={`rf-${road.id}`}>
                <path
                  d={road.d}
                  stroke={st.fillColor}
                  strokeWidth={st.fill}
                />
                {st.centerDash ? (
                  <path
                    d={road.d}
                    stroke="#c9ad73"
                    strokeOpacity="0.65"
                    strokeWidth="1.1"
                    strokeDasharray="10 9"
                  />
                ) : null}
              </g>
            );
          })}
        </g>

        {/* Quiet Kerala coconut palms & olive trees placed strictly in open margins */}
        <OliveCluster x={274} y={182} scale={1.1} />
        <OliveCluster x={302} y={196} scale={0.85} />
        <OliveCluster x={772} y={96} scale={1.15} />
        <OliveCluster x={818} y={500} scale={1.08} />
        <OliveCluster x={108} y={404} scale={1.12} />
        <OliveCluster x={558} y={492} scale={0.95} />

        <CoconutPalm x={232} y={288} scale={0.92} lean={-1} />
        <CoconutPalm x={312} y={356} scale={0.88} lean={1} />
        <CoconutPalm x={510} y={214} scale={0.86} lean={-1} />
        <CoconutPalm x={720} y={322} scale={0.95} lean={1} />
        <CoconutPalm x={896} y={292} scale={0.9} lean={-1} />
        <CoconutPalm x={662} y={548} scale={0.94} lean={1} />
        <CoconutPalm x={138} y={248} scale={0.85} lean={1} />

        {/* Real rotated cartographic road labels with parchment stroke halo */}
        <g
          fontSize="9.5"
          fontWeight="600"
          fill="#5c5140"
          stroke="#f6f1e7"
          strokeWidth="3.2"
          paintOrder="stroke"
          style={{ fontFamily: "var(--font-sans)", letterSpacing: "0.14em" }}
        >
          <text transform="translate(446 56) rotate(51)">ETTUMANOOR – ERNAKULAM RD · SH-15</text>
          <text transform="translate(716 334) rotate(30)">SH-15</text>
          <text transform="translate(734 156) rotate(-14)">KALATHOOR ROAD</text>
          <text transform="translate(362 544) rotate(12)">CANAL ROAD</text>
          <text transform="translate(88 504) rotate(-52)">VEDAGIRI–NAMBIYAKULAM RD</text>
        </g>

        {/* Real secondary nearby landmarks from OpenStreetMap */}
        <g fontSize="8.5" fill="#6d6454" style={{ fontFamily: "var(--font-sans)" }}>
          <circle cx={REAL_LANDMARKS.school.x} cy={REAL_LANDMARKS.school.y} r="3" fill="#8b9480" stroke="#f8f5ef" strokeWidth="1" />
          <text
            x={REAL_LANDMARKS.school.x - 8}
            y={REAL_LANDMARKS.school.y + 18}
            textAnchor="end"
            stroke="#f6f1e7"
            strokeWidth="3"
            paintOrder="stroke"
          >
            St. Thomas UP School
          </text>

          <circle cx={REAL_LANDMARKS.fuel.x} cy={REAL_LANDMARKS.fuel.y} r="3.2" fill="#8b6f3e" stroke="#f8f5ef" strokeWidth="1" />
          <text
            x={REAL_LANDMARKS.fuel.x - 8}
            y={REAL_LANDMARKS.fuel.y + 16}
            textAnchor="end"
            stroke="#f6f1e7"
            strokeWidth="3"
            paintOrder="stroke"
          >
            Bharat Petroleum
          </text>
        </g>

        {/* GSAP-Animated REAL OSRM Route Lines (Nambiyakulam Junction -> Church -> Parish Hall) */}
        {showRoutes ? (
          <g data-route-layer>
            {routes.map((route) => {
              const isPrimary = route.kind === "primary";
              const isHighlighted =
                isPrimary || activeVenueId === route.fromId || activeVenueId === route.toId;
              return (
                <g key={route.id}>
                  <path
                    d={route.pathD}
                    stroke="#c2a66e"
                    strokeOpacity={isPrimary ? 0.36 : 0.25}
                    strokeWidth={isPrimary ? 9 : 6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                  <path
                    data-route-path={route.id}
                    d={route.pathD}
                    stroke={isPrimary ? "#7a6332" : "#5c6650"}
                    strokeWidth={isPrimary ? 3.2 : 2.3}
                    strokeDasharray={isPrimary ? "9 6" : "4 5"}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={isHighlighted ? 0.98 : 0.65}
                    fill="none"
                  />
                  {isPrimary && !reducedMotion ? (
                    <circle r="5" fill="#7a6332" stroke="#f8f5ef" strokeWidth="1.8">
                      <animateMotion dur="6.5s" repeatCount="indefinite" path={route.pathD} />
                    </circle>
                  ) : null}
                  {isPrimary && route.distanceLabel ? (
                    <g transform={`translate(${route.labelX} ${route.labelY})`}>
                      <rect
                        x="-68"
                        y="-13"
                        width="136"
                        height="22"
                        rx="2"
                        fill="#181916"
                        fillOpacity="0.9"
                        stroke="#c2a66e"
                        strokeWidth="0.8"
                      />
                      <text
                        x="0"
                        y="1.5"
                        textAnchor="middle"
                        fontSize="8.8"
                        letterSpacing="1.1"
                        fill="#f5ecd8"
                        style={{ fontFamily: "var(--font-sans)", fontWeight: 500 }}
                      >
                        {route.distanceLabel.toUpperCase()}
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}
          </g>
        ) : null}

        {/* Bespoke Hand-Illustrated Architectural Landmarks at TRUE GPS Coordinates */}
        {venueIds.has("junction") ? (
          <g transform={`translate(${REAL_LANDMARKS.junction.x} ${REAL_LANDMARKS.junction.y})`}>
            <circle r="11" fill="#f8f5ef" stroke="#7a6332" strokeWidth="2" />
            <polygon points="0,-6 6,0 0,6 -6,0" fill="#7a6332" />
          </g>
        ) : null}
        {venueIds.has("church") ? (
          <MiniChurchIllustration x={REAL_LANDMARKS.church.x} y={REAL_LANDMARKS.church.y} />
        ) : null}
        {venueIds.has("reception") ? (
          <MiniHallIllustration x={REAL_LANDMARKS.hall.x} y={REAL_LANDMARKS.hall.y} />
        ) : null}

        {/* Delicate Leader Stems connecting offset medallion pins back to true GPS anchor dots */}
        <g stroke="#7a6332" strokeOpacity="0.7" strokeWidth="1" strokeDasharray="2.5 2.5">
          {venues.map((v) => (
            <line
              key={`stem-${v.id}`}
              x1={v.svgX}
              y1={v.svgY}
              x2={v.pinX}
              y2={v.pinY}
            />
          ))}
        </g>
      </g>

      {/* Heirloom Folio Double Border */}
      <rect
        x="14"
        y="14"
        width="972"
        height="612"
        rx="2"
        stroke="#c2a66e"
        strokeOpacity="0.62"
        strokeWidth="1.3"
      />
      <rect
        x="20"
        y="20"
        width="960"
        height="600"
        rx="1"
        stroke="#c2a66e"
        strokeOpacity="0.28"
        strokeWidth="0.75"
      />

      {/* Editorial Area Cartouche (top-left) */}
      <g transform="translate(34 34)" aria-hidden="true">
        <rect
          width="256"
          height="54"
          rx="2"
          fill="#f8f5ef"
          fillOpacity="0.93"
          stroke="#c2a66e"
          strokeOpacity="0.58"
          strokeWidth="0.85"
        />
        <text
          x="14"
          y="24"
          fontSize="15.5"
          fill="#181916"
          style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.03em" }}
        >
          Kothanalloor · Nambiyakulam
        </text>
        <text
          x="14"
          y="41"
          fontSize="8.8"
          fill="#7a6332"
          style={{ fontFamily: "var(--font-sans)", letterSpacing: "0.16em" }}
        >
          ST. THOMAS MOUNT PARISH · 1:1 SCALE
        </text>
      </g>

      <CompassRose />
      <MetricScaleBar />

      {/* Required OpenStreetMap ODbL attribution */}
      <text
        x="972"
        y="614"
        textAnchor="end"
        fontSize="8.5"
        fill="#5c564a"
        stroke="#f5f0e6"
        strokeWidth="2.5"
        paintOrder="stroke"
        style={{ fontFamily: "var(--font-sans)" }}
      >
        {KOTHANALLOOR_MAP_META.attribution}
      </text>
    </svg>
  );
}
