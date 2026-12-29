import type { RouteConnection, VenueLocation } from "@/config/venues.placeholders";

interface CoconutPalmProps {
  x: number;
  y: number;
  scale?: number;
  lean?: number;
}

function CoconutPalm({ x, y, scale = 1, lean = 1 }: CoconutPalmProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale * lean} ${scale})`}>
      {/* Soft ground shadow */}
      <ellipse cx="10" cy="2" rx="11" ry="3.2" fill="#5c6650" fillOpacity="0.14" />
      {/* Curved slender trunk */}
      <path
        d="M0 0 C2 -14, 7 -28, 12 -42"
        stroke="#7b6d58"
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M1 -6 L3 -6 M3 -14 L6 -14 M6 -23 L8 -23 M9 -32 L11 -32"
        stroke="#5d5242"
        strokeWidth="0.7"
        opacity="0.5"
      />
      {/* Feathery radiating fronds */}
      <g transform="translate(12 -42)" stroke="#4f5b43" strokeWidth="1.2" fill="none">
        <path d="M0 0 C-10 -6, -18 -3, -24 5" />
        <path d="M0 0 C-8 -12, -16 -14, -22 -10" />
        <path d="M0 0 C-2 -14, 5 -20, 12 -18" />
        <path d="M0 0 C9 -10, 18 -10, 24 -4" />
        <path d="M0 0 C11 -2, 18 5, 21 14" />
        <path d="M0 0 C4 6, 4 13, 1 18" />
      </g>
      <circle cx="12" cy="-42" r="2.2" fill="#6f7a60" />
    </g>
  );
}

function OliveCanopy({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="6" rx="16" ry="5.5" fill="#46503b" fillOpacity="0.14" />
      <circle cx="-8" cy="-2" r="10" fill="#8b967d" />
      <circle cx="7" cy="-4" r="11" fill="#778469" />
      <circle cx="0" cy="-10" r="12" fill="#99a38b" />
      <circle cx="-2" cy="-12" r="5" fill="#b4bda8" opacity="0.55" />
    </g>
  );
}

function KeralaHome({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="14" cy="18" rx="18" ry="5" fill="#46503b" fillOpacity="0.12" />
      {/* Lime-plaster walls */}
      <rect x="4" y="6" width="20" height="11" fill="#f6f1e7" stroke="#9e9079" strokeWidth="0.8" />
      {/* Terracotta pitched roof */}
      <polygon
        points="-1,7 14,-4 29,7"
        fill="#b8896d"
        stroke="#7d5843"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <rect x="12" y="10" width="4" height="7" fill="#6e5a47" />
    </g>
  );
}

function ChurchArchitecture({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* Courtyard paved ellipse */}
      <ellipse cx="0" cy="18" rx="68" ry="26" fill="#ebe3d5" stroke="#c8ba9f" strokeWidth="1" />
      <ellipse cx="0" cy="18" rx="54" ry="18" fill="none" stroke="#c2a66e" strokeWidth="0.7" strokeDasharray="3 4" opacity="0.7" />
      {/* Ground shadow */}
      <path d="M-40 16 L46 16 L54 24 L-34 24 Z" fill="#3f4636" fillOpacity="0.14" />

      {/* Main nave roof (recessed behind facade) */}
      <polygon
        points="-34,-18 14,-34 42,-16 42,10 -34,10"
        fill="#aa7e63"
        stroke="#74513c"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Side aisle walls */}
      <rect x="8" y="-12" width="32" height="24" fill="#eee7d9" stroke="#a6977f" strokeWidth="0.9" />
      {/* Side arched windows */}
      <path d="M16 -2 V6 M24 -2 V6 M32 -2 V6" stroke="#786b58" strokeWidth="1.6" strokeLinecap="round" />

      {/* Historic whitewashed Syro-Malabar stepped gable facade */}
      <path
        d="M-32 16 V-24 Q-32 -32 -22 -34 Q-16 -46 0 -54 Q16 -46 22 -34 Q32 -32 32 -24 V16 Z"
        fill="#fcf9f3"
        stroke="#8d7e67"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Subtle architectural cornice lines */}
      <line x1="-30" y1="-22" x2="30" y2="-22" stroke="#c2a66e" strokeWidth="0.9" />
      <line x1="-22" y1="-34" x2="22" y2="-34" stroke="#c2a66e" strokeWidth="0.8" />
      {/* Portico pediment */}
      <polygon
        points="-16,-2 0,-12 16,-2"
        fill="#a87b60"
        stroke="#74513c"
        strokeWidth="0.9"
      />
      {/* Arched wooden sanctuary portal */}
      <path
        d="M-7 16 V4 C-7 -2, 7 -2, 7 4 V16 Z"
        fill="#594735"
        stroke="#433426"
        strokeWidth="0.8"
      />
      {/* Upper facade oculus & niches */}
      <circle cx="0" cy="-40" r="3.4" fill="none" stroke="#c2a66e" strokeWidth="1" />
      <path d="M-21 -10 V-18 C-21 -21, -15 -21, -15 -18 V-10 Z" fill="#dfd5c3" />
      <path d="M15 -10 V-18 C15 -21, 21 -21, 21 -18 V-10 Z" fill="#dfd5c3" />

      {/* Golden roof peak Mar Thoma Cross */}
      <path d="M0 -54 V-68 M-5 -63 H5" stroke="#8a6d33" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="0" cy="-68.5" r="1.4" fill="#8a6d33" />

      {/* Iconic Kerala granite courtyard open-air cross */}
      <g transform="translate(-48 6)">
        <rect x="-6" y="10" width="12" height="5" fill="#9c9385" stroke="#6f675b" strokeWidth="0.7" />
        <rect x="-4" y="6" width="8" height="4" fill="#b0a798" stroke="#6f675b" strokeWidth="0.6" />
        <path d="M0 6 V-12 M-5 -6 H5" stroke="#7d7466" strokeWidth="2.1" strokeLinecap="round" />
      </g>
    </g>
  );
}

function ReceptionPavilion({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* Garden stone terrace */}
      <ellipse cx="0" cy="18" rx="64" ry="23" fill="#e9e2d4" stroke="#c7b99e" strokeWidth="1" />
      <rect x="-38" y="4" width="76" height="16" rx="2" fill="#efe9dc" stroke="#b9aa90" strokeWidth="0.8" />
      {/* Ground shadow */}
      <rect x="-42" y="18" width="86" height="7" rx="3" fill="#46503b" fillOpacity="0.14" />

      {/* Open timber colonnade pillars */}
      {[-30, -15, 0, 15, 30].map((px) => (
        <line
          key={px}
          x1={px}
          y1="-8"
          x2={px}
          y2="14"
          stroke="#6d523c"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      ))}
      {/* Warm inner lamp glow dots */}
      <circle cx="-22" cy="4" r="2.2" fill="#d9be83" opacity="0.85" />
      <circle cx="0" cy="4" r="2.5" fill="#d9be83" opacity="0.9" />
      <circle cx="22" cy="4" r="2.2" fill="#d9be83" opacity="0.85" />

      {/* Kerala tiered terracotta hipped roof */}
      <polygon
        points="-46,-6 0,-28 46,-6"
        fill="#b6866a"
        stroke="#78543f"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <polygon
        points="-28,-14 0,-32 28,-14"
        fill="#c39579"
        stroke="#78543f"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <line x1="-12" y1="-26" x2="12" y2="-26" stroke="#c2a66e" strokeWidth="1.4" strokeLinecap="round" />

      {/* Delicate jasmine garden hedge accents */}
      <path
        d="M-50 18 Q-32 24 -12 22 M12 22 Q32 24 50 18"
        stroke="#637055"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="-38" cy="21" r="1.4" fill="#fcfaf5" />
      <circle cx="-24" cy="22" r="1.4" fill="#fcfaf5" />
      <circle cx="24" cy="22" r="1.4" fill="#fcfaf5" />
      <circle cx="38" cy="21" r="1.4" fill="#fcfaf5" />
    </g>
  );
}

function ParkingMeadow({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-26" y="-12" width="52" height="26" rx="4" fill="#ebe4d6" stroke="#b6a78e" strokeWidth="1" />
      <path d="M-12 -10 V12 M0 -10 V12 M12 -10 V12" stroke="#c2a66e" strokeWidth="0.8" strokeDasharray="2 3" />
      <text
        x="0"
        y="4"
        textAnchor="middle"
        fontSize="11"
        fill="#5c6650"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        P
      </text>
    </g>
  );
}

function ArrivalStation({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="14" rx="34" ry="12" fill="#e8e1d2" stroke="#c4b69b" strokeWidth="0.8" />
      <rect x="-22" y="-4" width="44" height="14" fill="#faf6ef" stroke="#998b74" strokeWidth="0.9" />
      <polygon points="-28,-4 0,-18 28,-4" fill="#8b9480" stroke="#5b6352" strokeWidth="0.9" />
      <path d="M-14 10 V2 M-4 10 V2 M4 10 V2 M14 10 V2" stroke="#7d7261" strokeWidth="1.2" />
    </g>
  );
}

function CompassRose() {
  return (
    <g transform="translate(86 552)" opacity="0.85" aria-hidden="true">
      <circle cx="0" cy="0" r="34" fill="#f8f5ef" fillOpacity="0.82" stroke="#c2a66e" strokeWidth="0.9" />
      <circle cx="0" cy="0" r="28" fill="none" stroke="#c2a66e" strokeWidth="0.5" strokeDasharray="2 3" />
      {/* 4 cardinal points */}
      <polygon points="0,-24 4,0 0,24 -4,0" fill="#5c6650" fillOpacity="0.72" />
      <polygon points="-24,0 0,-4 24,0 0,4" fill="#c2a66e" fillOpacity="0.75" />
      <polygon points="0,-24 4,0 0,0" fill="#46503b" />
      <circle cx="0" cy="0" r="2.6" fill="#f8f5ef" stroke="#7a6332" strokeWidth="0.9" />
      <text
        x="0"
        y="-39"
        textAnchor="middle"
        fontSize="11"
        letterSpacing="2"
        fill="#7a6332"
        style={{ fontFamily: "var(--font-serif)", fontWeight: 600 }}
      >
        N
      </text>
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
 * Bespoke heirloom illustrated SVG canvas depicting Kerala backwaters,
 * coconut groves, hillside contours, parish church architecture, reception
 * pavilion, and animated editorial route lines — with zero invented landmarks.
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

  return (
    <svg
      viewBox="0 0 1000 640"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Bespoke illustrated keepsake map showing configurable Kerala parish church, reception pavilion, landscape elements, and illustrative route paths"
    >
      <defs>
        <linearGradient id="folio-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f6f1e7" />
          <stop offset="52%" stopColor="#efe8da" />
          <stop offset="100%" stopColor="#e7decb" />
        </linearGradient>
        <linearGradient id="lagoon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#cfd8d3" />
          <stop offset="55%" stopColor="#bcc8c1" />
          <stop offset="100%" stopColor="#aab8b0" />
        </linearGradient>
        <filter id="paper-shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="1" stdDeviation="1.4" floodColor="#f8f5ef" floodOpacity="0.92" />
        </filter>
      </defs>

      {/* 1. Heirloom parchment base & subtle engraved graticule */}
      <rect width="1000" height="640" fill="url(#folio-bg)" />
      <g stroke="#c2a66e" strokeOpacity="0.11" strokeWidth="0.7">
        {[160, 320, 480, 640, 800].map((gx) => (
          <line key={`gx-${gx}`} x1={gx} y1="18" x2={gx} y2="622" />
        ))}
        {[160, 320, 480].map((gy) => (
          <line key={`gy-${gy}`} x1="18" y1={gy} x2="982" y2={gy} />
        ))}
      </g>

      {/* 2. Topographic olive hillside contours */}
      <path
        d="M580 0 C630 84, 710 112, 815 92 C898 76, 956 122, 1000 164 V0 Z"
        fill="#dce2d4"
        opacity="0.75"
      />
      <path
        d="M650 0 C690 56, 760 72, 845 58 C920 46, 966 78, 1000 106 V0 Z"
        fill="#ced6c3"
        opacity="0.7"
      />
      <path
        d="M0 442 C96 426, 174 470, 238 538 C288 592, 344 612, 412 640 H0 Z"
        fill="#dde2d4"
        opacity="0.7"
      />
      <path
        d="M0 508 C84 500, 146 544, 198 602 L240 640 H0 Z"
        fill="#ccd4c0"
        opacity="0.65"
      />

      {/* Terraced Kerala paddy contour patches */}
      <g opacity="0.55">
        <path
          d="M558 398 C624 374, 738 392, 796 446 C726 492, 622 496, 560 460 Z"
          fill="#dde3d2"
          stroke="#b3bea3"
          strokeWidth="0.9"
        />
        <path d="M576 422 C634 402, 716 414, 770 452" stroke="#aab698" strokeWidth="0.8" />
        <path d="M574 440 C634 422, 706 432, 750 466" stroke="#aab698" strokeWidth="0.8" />
      </g>

      {/* 3. Serene Kerala backwater lagoon & meandering waterway */}
      <path
        d="M-10 302 C82 288, 128 334, 122 394 C116 446, 168 486, 260 512 C340 534, 386 594, 492 650 L620 650 C524 584, 464 532, 378 502 C264 462, 184 442, 180 384 C176 322, 120 264, -10 250 Z"
        fill="url(#lagoon-grad)"
        stroke="#9aa8a0"
        strokeWidth="1.2"
      />
      {/* Upper-east winding creek */}
      <path
        d="M842 -10 C826 78, 868 148, 898 214 C934 294, 870 398, 922 478 C954 528, 982 548, 1012 562 L1012 528 C986 512, 956 488, 938 446 C902 362, 962 276, 926 196 C894 128, 860 66, 878 -10 Z"
        fill="url(#lagoon-grad)"
        stroke="#9aa8a0"
        strokeWidth="1"
      />
      {/* Water ripples */}
      <g stroke="#f5f3ec" strokeWidth="1" strokeLinecap="round" opacity="0.62">
        <path d="M22 278 C46 274, 70 280, 92 290" />
        <path d="M148 394 C156 418, 174 434, 200 448" />
        <path d="M268 488 C298 498, 326 512, 352 528" />
        <path d="M908 262 C916 286, 912 312, 902 336" />
        <path d="M926 456 C944 484, 962 504, 982 518" />
      </g>
      {/* Tiny traditional kettuvallam boat silhouette in lagoon */}
      <g transform="translate(242 476) rotate(18)" opacity="0.68">
        <path d="M-12 0 Q0 6 14 0 Q2 3 -12 0 Z" fill="#6f5a46" />
        <path d="M-6 0 C-4 -6, 6 -6, 8 0 Z" fill="#b49a73" stroke="#6f5a46" strokeWidth="0.6" />
      </g>

      {/* 4. Secondary village editorial road network */}
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* Background linen road shoulders */}
        <path
          d="M 40 436 C 142 396, 208 386, 290 360 C 378 318, 434 268, 522 288 C 602 306, 650 302, 736 262 C 818 224, 882 204, 976 218"
          stroke="#c8baa0"
          strokeWidth="12"
        />
        <path
          d="M 196 186 C 216 238, 214 278, 246 320 C 264 342, 274 350, 290 360"
          stroke="#c8baa0"
          strokeWidth="9"
        />
        <path
          d="M 520 500 C 452 466, 372 448, 322 398 L 290 360"
          stroke="#c8baa0"
          strokeWidth="8.5"
        />
        <path
          d="M 498 282 C 482 200, 522 142, 608 112"
          stroke="#c8baa0"
          strokeWidth="7"
          opacity="0.7"
        />
        {/* Crisp ivory inner roadbed */}
        <path
          d="M 40 436 C 142 396, 208 386, 290 360 C 378 318, 434 268, 522 288 C 602 306, 650 302, 736 262 C 818 224, 882 204, 976 218"
          stroke="#faf6ee"
          strokeWidth="8.5"
        />
        <path
          d="M 196 186 C 216 238, 214 278, 246 320 C 264 342, 274 350, 290 360"
          stroke="#faf6ee"
          strokeWidth="6"
        />
        <path
          d="M 520 500 C 452 466, 372 448, 322 398 L 290 360"
          stroke="#faf6ee"
          strokeWidth="5.8"
        />
        <path
          d="M 498 282 C 482 200, 522 142, 608 112"
          stroke="#faf6ee"
          strokeWidth="4.6"
          opacity="0.82"
        />
        {/* Subtle stone bridge crossing creek near northeast */}
        <rect
          x="874"
          y="206"
          width="36"
          height="14"
          rx="2"
          fill="#ded3bf"
          stroke="#8d7d64"
          strokeWidth="0.9"
          transform="rotate(-8 892 213)"
        />
      </g>

      {/* 5. Small Kerala homes tucked along greenery */}
      <KeralaHome x={428} y={208} scale={0.9} />
      <KeralaHome x={596} y={142} scale={0.85} />
      <KeralaHome x={614} y={362} scale={0.8} />
      <KeralaHome x={212} y={536} scale={0.82} />
      <KeralaHome x={808} y={404} scale={0.88} />

      {/* 6. Trees, Olive Canopies & Coconut Palm Groves */}
      <OliveCanopy x={386} y={182} scale={1.15} />
      <OliveCanopy x={414} y={168} scale={0.88} />
      <OliveCanopy x={622} y={194} scale={1.08} />
      <OliveCanopy x={656} y={208} scale={0.82} />
      <OliveCanopy x={818} y={348} scale={1.12} />
      <OliveCanopy x={844} y={368} scale={0.9} />
      <OliveCanopy x={112} y={492} scale={1.25} />
      <OliveCanopy x={152} y={518} scale={0.92} />
      <OliveCanopy x={610} y={534} scale={1.05} />
      <OliveCanopy x={706} y={512} scale={1.18} />
      <OliveCanopy x={744} y={526} scale={0.85} />

      <CoconutPalm x={208} y={348} scale={0.96} lean={-1} />
      <CoconutPalm x={364} y={356} scale={0.9} lean={1} />
      <CoconutPalm x={654} y={268} scale={0.92} lean={-1} />
      <CoconutPalm x={820} y={272} scale={1.05} lean={1} />
      <CoconutPalm x={516} y={222} scale={0.88} lean={1} />
      <CoconutPalm x={76} y={310} scale={0.86} lean={1} />
      <CoconutPalm x={286} y={562} scale={0.95} lean={-1} />
      <CoconutPalm x={662} y={472} scale={0.88} lean={1} />
      <CoconutPalm x={896} y={142} scale={0.92} lean={-1} />
      <CoconutPalm x={94} y={196} scale={0.82} lean={-1} />

      {/* 7. Bespoke Architectural Venue Vignettes */}
      {venueIds.has("transit") ? <ArrivalStation x={196} y={186} /> : null}
      {venueIds.has("parking") ? <ParkingMeadow x={520} y={500} /> : null}
      {venueIds.has("church") ? <ChurchArchitecture x={290} y={360} /> : null}
      {venueIds.has("reception") ? <ReceptionPavilion x={736} y={262} /> : null}

      {/* 8. Animated Editorial Route Connections */}
      {showRoutes ? (
        <g data-route-layer>
          {routes.map((route) => {
            if (!venueIds.has(route.fromId) || !venueIds.has(route.toId)) return null;
            const isPrimary = route.kind === "primary";
            const isHighlighted =
              isPrimary || activeVenueId === route.fromId || activeVenueId === route.toId;
            return (
              <g key={route.id}>
                {/* Subtle soft glow base */}
                <path
                  d={route.pathD}
                  stroke="#c2a66e"
                  strokeOpacity={isPrimary ? 0.25 : 0.14}
                  strokeWidth={isPrimary ? 6 : 4}
                  strokeLinecap="round"
                  fill="none"
                />
                {/* GSAP-animated route line */}
                <path
                  data-route-path={route.id}
                  d={route.pathD}
                  stroke={isPrimary ? "#7a6332" : "#5c6650"}
                  strokeWidth={isPrimary ? 2.4 : 1.7}
                  strokeDasharray={isPrimary ? "8 6" : "4 6"}
                  strokeLinecap="round"
                  opacity={isHighlighted ? 0.95 : 0.5}
                  fill="none"
                />
                {/* Travelling gold journey beacon on primary route */}
                {isPrimary && !reducedMotion ? (
                  <circle r="4.5" fill="#7a6332" stroke="#f8f5ef" strokeWidth="1.5">
                    <animateMotion
                      dur="7s"
                      repeatCount="indefinite"
                      path={route.pathD}
                    />
                  </circle>
                ) : null}
                {/* Route label with crisp parchment halo */}
                {isPrimary ? (
                  <text
                    x={route.labelX}
                    y={route.labelY}
                    textAnchor="middle"
                    fontSize="11"
                    letterSpacing="1.8"
                    fill="#6a5428"
                    filter="url(#paper-shadow)"
                    style={{
                      fontFamily: "var(--font-sans)",
                      fontWeight: 500,
                      textTransform: "uppercase",
                    }}
                  >
                    {route.label}
                  </text>
                ) : null}
              </g>
            );
          })}
        </g>
      ) : null}

      {/* 9. Heirloom Folio Frame & Corner Marks */}
      <rect
        x="14"
        y="14"
        width="972"
        height="612"
        rx="2"
        stroke="#c2a66e"
        strokeOpacity="0.58"
        strokeWidth="1.2"
      />
      <rect
        x="21"
        y="21"
        width="958"
        height="598"
        rx="1"
        stroke="#c2a66e"
        strokeOpacity="0.26"
        strokeWidth="0.7"
      />

      {/* Quiet Editorial Cartouche (top-left) */}
      <g transform="translate(40 42)" aria-hidden="true">
        <rect
          width="216"
          height="52"
          rx="2"
          fill="#f8f5ef"
          fillOpacity="0.9"
          stroke="#c2a66e"
          strokeOpacity="0.55"
          strokeWidth="0.8"
        />
        <text
          x="16"
          y="23"
          fontSize="15"
          fill="#181916"
          style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.04em" }}
        >
          Wedding Journey
        </text>
        <text
          x="16"
          y="39"
          fontSize="9"
          fill="#7a6332"
          style={{ fontFamily: "var(--font-sans)", letterSpacing: "0.18em" }}
        >
          SCHEMATIC · NOT TO SCALE
        </text>
      </g>

      <CompassRose />
    </svg>
  );
}
