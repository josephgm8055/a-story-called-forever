import type {
  EventMapKey,
  RouteConnection,
  VenueLocation,
} from "@/config/venues.placeholders";
import {
  KOTHANALLOOR_MAP_META,
  REAL_AREAS,
  REAL_BUILDINGS,
  REAL_LANDMARKS,
  REAL_RAILWAYS,
  REAL_ROADS,
  REAL_ROUTES,
  REAL_WATERWAYS,
  type RealMapPath,
} from "@/config/kothanalloor-map-data";
import {
  MANNAR_AREAS,
  MANNAR_BUILDINGS,
  MANNAR_LANDMARKS,
  MANNAR_MAP_META,
  MANNAR_RAILWAYS,
  MANNAR_ROADS,
  MANNAR_ROUTES,
  MANNAR_WATERWAYS,
} from "@/config/mannar-map-data";

export interface RoadLabelSpec {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly rotate: number;
  readonly size?: number;
}

export interface SecondaryPoiSpec {
  readonly x: number;
  readonly y: number;
  readonly label: string;
  readonly align?: "start" | "end" | "middle";
  readonly dx?: number;
  readonly dy?: number;
  readonly color?: string;
}

export interface AtlasMapConfig {
  readonly key: EventMapKey;
  readonly tabLabel: string;
  readonly shortLocation: string;
  readonly cartoucheTitle: string;
  readonly cartoucheSubtitle: string;
  readonly ariaLabel: string;
  readonly legendNote: string;
  readonly pxPer100Meters: number;
  readonly attribution: string;
  readonly roads: readonly RealMapPath[];
  readonly waterways: readonly RealMapPath[];
  readonly railways: readonly RealMapPath[];
  readonly buildings: readonly RealMapPath[];
  readonly areas: readonly RealMapPath[];
  readonly churchCoords: { readonly x: number; readonly y: number };
  readonly hallCoords?: { readonly x: number; readonly y: number };
  readonly junctionCoords: { readonly x: number; readonly y: number };
  readonly homeCoords: { readonly x: number; readonly y: number };
  readonly homeVariant: "groom" | "bride";
  readonly drivewayAccessPath?: string;
  readonly roadLabels: readonly RoadLabelSpec[];
  readonly secondaryPois: readonly SecondaryPoiSpec[];
  readonly palms: readonly { x: number; y: number; scale: number; lean: number; delay: number }[];
  readonly canopies: readonly { x: number; y: number; scale: number }[];
  readonly venues: readonly VenueLocation[];
  readonly routes: readonly RouteConnection[];
}

/**
 * Verified Wedding (Nambiyakulam) venues resolved directly from the user's
 * shared Google Maps links and projected 1:1 conformally onto OSM geometry.
 * Vehicle directions run strictly Home -> Church and Junction -> Church.
 */
export const realWeddingVenues: readonly VenueLocation[] = [
  {
    id: "church",
    slug: "st-thomas-mount-church-nambiyakulam",
    category: "church",
    name: "St. Thomas Mount Church · Nambiyakulam",
    subtitle: "Holy Matrimony · 23 Jan 2027 · 11:00 AM",
    eventLabel: "Church",
    address:
      "St. Thomas Mount Syro-Malabar Catholic Church, Nambiyakulam, Kanakkary P.O., Kerala 686632",
    addressPlaceholder: "Nambiyakulam, Kanakkary P.O., Kerala 686632",
    latitude: REAL_LANDMARKS.church.lat,
    longitude: REAL_LANDMARKS.church.lon,
    googleMapsUrl: "https://maps.app.goo.gl/bwhDvwgFPsxzjsZm9?g_st=ac",
    svgX: REAL_LANDMARKS.church.x,
    svgY: REAL_LANDMARKS.church.y,
    pinX: 336,
    pinY: 132,
    imageSrc: "/images/venue-church-sanctuary.jpg",
    imageAlt: "St. Thomas Mount Church Nambiyakulam courtyard",
    routeBadge: `${KOTHANALLOOR_MAP_META.groomHomeToChurchRoadMeters} m from Mukalel · ${KOTHANALLOOR_MAP_META.junctionToChurchRoadMeters} m from Jn`,
    parkingNotes: "Parish courtyard & overflow parking details to be shared shortly.",
    arrivalNotes:
      "Syro-Malabar Qurbana begins at 11:00 AM. From Mukalel, drive north-east along Vedagiri–Nambiyakulam Road to St. Thomas Mount Church (~935 m). From SH-15, turn west at Nambiyakulam Junction (~317 m).",
    isPrimary: true,
    isPlaceholder: false,
  },
  {
    id: "reception",
    slug: "st-thomas-mount-parish-hall-nambiyakulam",
    category: "reception",
    name: "St. Thomas Mount Parish Hall · Nambiyakulam",
    subtitle: "Reception · 23 Jan 2027 · 1:00 PM (PG5M+8G4)",
    eventLabel: "Reception",
    address:
      "PG5M+8G4, St. Thomas Mount Parish Hall, Nambiyakulam, Kanakkary, Kerala 686632",
    addressPlaceholder: "Nambiyakulam, Kanakkary, Kerala 686632",
    latitude: REAL_LANDMARKS.hall.lat,
    longitude: REAL_LANDMARKS.hall.lon,
    googleMapsUrl: "https://maps.app.goo.gl/1fUPRbLTRvgJvxw79?g_st=ac",
    svgX: REAL_LANDMARKS.hall.x,
    svgY: REAL_LANDMARKS.hall.y,
    pinX: 546,
    pinY: 294,
    imageSrc: "/images/venue-reception-pavilion.jpg",
    imageAlt: "St. Thomas Mount Parish Hall reception pavilion",
    routeBadge: `${KOTHANALLOOR_MAP_META.churchToHallRoadMeters} m road / parish compound`,
    parkingNotes: "Auditorium parking bays & guest drop-off guidance to be confirmed.",
    arrivalNotes:
      "Directly beside the church on the St. Thomas Mount parish grounds — an easy walk right after Holy Matrimony.",
    isPrimary: true,
    isPlaceholder: false,
  },
  {
    id: "groom-home",
    slug: "groom-home-nambiyakulam",
    category: "home",
    name: "Mukalel · Groom's Home",
    subtitle: "Joseph George · Vedagiri–Nambiyakulam Rd",
    eventLabel: "Mukalel",
    address:
      "Mukalel, Vedagiri–Nambiyakulam Road, Kanakkary, Kerala 686632",
    addressPlaceholder: "Mukalel, Kanakkary, Kerala 686632",
    latitude: REAL_LANDMARKS.groomHome.lat,
    longitude: REAL_LANDMARKS.groomHome.lon,
    googleMapsUrl: "https://maps.app.goo.gl/gCJFgbxyknnRquxk7?g_st=ac",
    svgX: REAL_LANDMARKS.groomHome.x,
    svgY: REAL_LANDMARKS.groomHome.y,
    pinX: 162,
    pinY: 468,
    imageSrc: null,
    imageAlt: null,
    routeBadge: `${KOTHANALLOOR_MAP_META.groomHomeToChurchRoadMeters} m drive to Church`,
    parkingNotes: "Gate access & lane parking details to be confirmed.",
    arrivalNotes:
      "From Mukalel, head north-east along Vedagiri–Nambiyakulam Road toward Nambiyakulam: bear left at the fork to reach St. Thomas Mount Church (~935 m), or continue east to SH-15 (~970 m).",
    isPrimary: true,
    isPlaceholder: false,
  },
  {
    id: "junction",
    slug: "nambiyakulam-junction",
    category: "transit",
    name: "Nambiyakulam Junction",
    subtitle: "Main Turnoff · Ettumanoor–Ernakulam Rd (SH-15)",
    eventLabel: "Junction",
    address: "Nambiyakulam Junction, SH-15, Kanakkary, Kerala 686632",
    addressPlaceholder: "Nambiyakulam, Kanakkary, Kerala 686632",
    latitude: REAL_LANDMARKS.junction.lat,
    longitude: REAL_LANDMARKS.junction.lon,
    googleMapsUrl: "https://maps.app.goo.gl/5Yjv7WSuga66iBs96?g_st=ac",
    svgX: REAL_LANDMARKS.junction.x,
    svgY: REAL_LANDMARKS.junction.y,
    pinX: 804,
    pinY: 146,
    imageSrc: null,
    imageAlt: null,
    routeBadge: "Turnoff on SH-15",
    parkingNotes:
      "Landmark junction on SH-15 beside Nambiyakulam Bus Stop. Continue west to the parish grounds for parking.",
    arrivalNotes:
      "From SH-15 (Ettumanoor–Ernakulam Road), turn west at Nambiyakulam Junction and bear right at the fork to reach St. Thomas Mount Church (~317 m).",
    isPrimary: false,
    isPlaceholder: false,
  },
] as const;

export const realWeddingRoutes: readonly RouteConnection[] = [
  {
    id: "groom-home-to-church",
    fromId: "groom-home",
    toId: "church",
    label: "Mukalel → Church",
    distanceLabel: `${KOTHANALLOOR_MAP_META.groomHomeToChurchRoadMeters} m · ~2 min drive`,
    kind: "primary",
    pathD: REAL_ROUTES.groomHomeToChurch,
    labelX: 392,
    labelY: 368,
  },
  {
    id: "junction-to-church",
    fromId: "junction",
    toId: "church",
    label: "Junction → Church",
    distanceLabel: `${KOTHANALLOOR_MAP_META.junctionToChurchRoadMeters} m · ~1 min drive`,
    kind: "primary",
    pathD: REAL_ROUTES.junctionToChurch,
    labelX: 590,
    labelY: 130,
  },
  {
    id: "groom-home-to-junction",
    fromId: "groom-home",
    toId: "junction",
    label: "Mukalel → Junction",
    distanceLabel: `${KOTHANALLOOR_MAP_META.groomHomeToJunctionRoadMeters} m · ~2 min drive`,
    kind: "secondary",
    pathD: REAL_ROUTES.groomHomeToJunction,
    labelX: 462,
    labelY: 424,
  },
  {
    id: "church-to-hall",
    fromId: "church",
    toId: "reception",
    label: "Parish Hall Walk",
    distanceLabel: `~${KOTHANALLOOR_MAP_META.churchToHallRoadMeters} m lane`,
    kind: "secondary",
    pathD: REAL_ROUTES.churchToHall,
    labelX: 492,
    labelY: 196,
  },
] as const;

/**
 * Verified Engagement (Betrothal — Mannar, Poozhikol) venues resolved directly
 * from the user's Google Maps links and projected 1:1 conformally onto OSM.
 * Vehicle directions run strictly Home -> Church and Junction -> Church.
 */
export const realEngagementVenues: readonly VenueLocation[] = [
  {
    id: "mannar-church",
    slug: "st-marys-mount-church-mannar",
    category: "church",
    name: "St. Mary's Mount Church · Mannar",
    subtitle: "Betrothal · 16 Jan 2027 · 12:00 Noon (Lunch at Parish Hall)",
    eventLabel: "Church",
    address:
      "QFG9+C4F, St. Mary's Mount Syro-Malabar Church, Mannar, Poozhikol, Kerala 686604",
    addressPlaceholder: "Mannar, Poozhikol, Kottayam, Kerala 686604",
    latitude: MANNAR_LANDMARKS.church.lat,
    longitude: MANNAR_LANDMARKS.church.lon,
    googleMapsUrl: "https://maps.app.goo.gl/VJc5gVV3a9TiDniWA",
    svgX: MANNAR_LANDMARKS.church.x,
    svgY: MANNAR_LANDMARKS.church.y,
    pinX: 738,
    pinY: 344,
    imageSrc: "/images/venue-church-sanctuary.jpg",
    imageAlt: "St. Mary's Mount Church Mannar courtyard",
    routeBadge: `${MANNAR_MAP_META.brideHomeToChurchRoadMeters} m from Chakkalayil · ${MANNAR_MAP_META.junctionToChurchRoadMeters} m from Jn`,
    parkingNotes: "Parish courtyard & hall parking details to be confirmed.",
    arrivalNotes:
      "Betrothal at 12:00 noon, followed by lunch at the Parish Hall, Mannar right beside the church. From Chakkalayil, drive via the local loop north to SH-15 and south down Mannar Church Road (~1.1 km). From Mannar Junction directly, head south on Mannar Church Road (~293 m).",
    isPrimary: true,
    isPlaceholder: false,
  },
  {
    id: "bride-home",
    slug: "bride-home-mannar",
    category: "home",
    name: "Chakkalayil · Bride's Home",
    subtitle: "Christymol James · Mannar, Poozhikol",
    eventLabel: "Chakkalayil",
    address: "Chakkalayil, Mannar, Poozhikol, Kaduthuruthy, Kerala 686604",
    addressPlaceholder: "Chakkalayil, Mannar, Poozhikol, Kerala 686604",
    latitude: MANNAR_LANDMARKS.brideHome.lat,
    longitude: MANNAR_LANDMARKS.brideHome.lon,
    googleMapsUrl: "https://maps.app.goo.gl/t1NzvvnWFM5v8WxdA?g_st=ac",
    svgX: MANNAR_LANDMARKS.brideHome.x,
    svgY: MANNAR_LANDMARKS.brideHome.y,
    pinX: 288,
    pinY: 340,
    imageSrc: null,
    imageAlt: null,
    routeBadge: `${MANNAR_MAP_META.brideHomeToChurchRoadMeters} m drive to Church`,
    parkingNotes: "Residence lane parking & drop-off details to be confirmed.",
    arrivalNotes:
      "Leave via the short access lane (~40 m), follow the signed village road east and north to SH-15, then turn south onto Mannar Church Road to reach St. Mary's Mount Church.",
    isPrimary: true,
    isPlaceholder: false,
  },
  {
    id: "mannar-junction",
    slug: "mannar-junction-sh15",
    category: "transit",
    name: "Mannar Junction",
    subtitle: "Main Turnoff · Pala–Vaikom Rd (SH-15)",
    eventLabel: "Mannar Jn",
    address: "QFH8+5M, Mannar Junction, SH-15, Kaduthuruthy, Kerala 686604",
    addressPlaceholder: "Mannar Junction, SH-15, Kerala 686604",
    latitude: MANNAR_LANDMARKS.junction.lat,
    longitude: MANNAR_LANDMARKS.junction.lon,
    googleMapsUrl: "https://maps.app.goo.gl/4wSS2gzLyBYSGLM17?g_st=ac",
    svgX: MANNAR_LANDMARKS.junction.x,
    svgY: MANNAR_LANDMARKS.junction.y,
    pinX: 604,
    pinY: 96,
    imageSrc: null,
    imageAlt: null,
    routeBadge: "Turnoff on SH-15",
    parkingNotes:
      "Main highway bus stop & junction on SH-15 (Pala–Vaikom Road). Turn south onto Mannar Church Road for the church.",
    arrivalNotes:
      "Located directly on SH-15 beside Health Centre Mannar — ~293 m straight down Mannar Church Road to St. Mary's Mount Church.",
    isPrimary: false,
    isPlaceholder: false,
  },
] as const;

export const realEngagementRoutes: readonly RouteConnection[] = [
  {
    id: "bride-home-to-church",
    fromId: "bride-home",
    toId: "mannar-church",
    label: "Chakkalayil → Church",
    distanceLabel: `${MANNAR_MAP_META.brideHomeToChurchRoadMeters} m · ~3 min drive`,
    kind: "primary",
    pathD: MANNAR_ROUTES.brideHomeToChurch,
    labelX: 528,
    labelY: 520,
  },
  {
    id: "mannar-jn-to-church",
    fromId: "mannar-junction",
    toId: "mannar-church",
    label: "Mannar Jn → Church",
    distanceLabel: `${MANNAR_MAP_META.junctionToChurchRoadMeters} m · ~41 s drive`,
    kind: "primary",
    pathD: MANNAR_ROUTES.junctionToChurch,
    labelX: 620,
    labelY: 274,
  },
  {
    id: "bride-home-to-junction",
    fromId: "bride-home",
    toId: "mannar-junction",
    label: "Chakkalayil → Mannar Jn",
    distanceLabel: `${MANNAR_MAP_META.brideHomeToJunctionRoadMeters} m · ~2 min drive`,
    kind: "secondary",
    pathD: MANNAR_ROUTES.brideHomeToJunction,
    labelX: 696,
    labelY: 506,
  },
] as const;

export const ATLAS_MAPS: Record<EventMapKey, AtlasMapConfig> = {
  wedding: {
    key: "wedding",
    tabLabel: "Wedding · Nambiyakulam",
    shortLocation: "Nambiyakulam · Kanakkary",
    cartoucheTitle: "Nambiyakulam · St. Thomas Mount",
    cartoucheSubtitle: "WEDDING · 23 JAN 2027 · MUKALEL → CHURCH",
    ariaLabel:
      "True-scale illustrated Wedding map of Nambiyakulam showing Mukalel (Groom's Home) driving route to St. Thomas Mount Church, St. Thomas Mount Parish Hall, and Nambiyakulam Junction SH-15",
    legendNote: "Wedding Map · Nambiyakulam (1:1 conformal)",
    pxPer100Meters: KOTHANALLOOR_MAP_META.pxPer100Meters,
    attribution: KOTHANALLOOR_MAP_META.attribution,
    roads: REAL_ROADS,
    waterways: REAL_WATERWAYS,
    railways: REAL_RAILWAYS,
    buildings: REAL_BUILDINGS,
    areas: REAL_AREAS,
    churchCoords: { x: REAL_LANDMARKS.church.x, y: REAL_LANDMARKS.church.y },
    hallCoords: { x: REAL_LANDMARKS.hall.x, y: REAL_LANDMARKS.hall.y },
    junctionCoords: { x: REAL_LANDMARKS.junction.x, y: REAL_LANDMARKS.junction.y },
    homeCoords: { x: REAL_LANDMARKS.groomHome.x, y: REAL_LANDMARKS.groomHome.y },
    homeVariant: "groom",
    roadLabels: [
      { text: "ETTUMANOOR – ERNAKULAM RD · SH-15", x: 750, y: 212, rotate: 37, size: 9.2 },
      { text: "SH-15", x: 562, y: 58, rotate: 46, size: 8.5 },
      { text: "KALATHOOR ROAD", x: 758, y: 54, rotate: -16, size: 8.2 },
      { text: "CANAL ROAD", x: 422, y: 368, rotate: 18, size: 8.2 },
      { text: "VEDAGIRI–NAMBIYAKULAM RD", x: 242, y: 462, rotate: -62, size: 7.8 },
    ],
    secondaryPois: [
      {
        x: REAL_LANDMARKS.fuel.x,
        y: REAL_LANDMARKS.fuel.y,
        label: "Bharat Petroleum",
        align: "start",
        dx: 8,
        dy: 4,
        color: "#b45309",
      },
    ],
    palms: [
      { x: 146, y: 196, scale: 0.96, lean: -1, delay: 0 },
      { x: 238, y: 248, scale: 0.88, lean: 1, delay: 1.1 },
      { x: 866, y: 210, scale: 0.95, lean: -1, delay: 2.0 },
      { x: 918, y: 332, scale: 0.88, lean: 1, delay: 0.7 },
      { x: 642, y: 526, scale: 0.94, lean: 1, delay: 1.6 },
      { x: 122, y: 360, scale: 0.9, lean: -1, delay: 2.5 },
      { x: 804, y: 556, scale: 0.85, lean: 1, delay: 0.4 },
    ],
    canopies: [
      { x: 108, y: 294, scale: 1.1 },
      { x: 204, y: 138, scale: 0.95 },
      { x: 886, y: 92, scale: 1.15 },
      { x: 910, y: 516, scale: 1.08 },
      { x: 562, y: 540, scale: 0.96 },
      { x: 170, y: 576, scale: 0.9 },
      { x: 422, y: 548, scale: 1.02 },
    ],
    venues: realWeddingVenues,
    routes: realWeddingRoutes,
  },

  engagement: {
    key: "engagement",
    tabLabel: "Engagement · Mannar",
    shortLocation: "Mannar · Poozhikol",
    cartoucheTitle: "Mannar · St. Mary's Mount",
    cartoucheSubtitle: "ENGAGEMENT · 16 JAN 2027 · CHAKKALAYIL → CHURCH",
    ariaLabel:
      "True-scale illustrated Engagement map of Mannar, Poozhikol showing Chakkalayil (Bride's Home) driving route to St. Mary's Mount Church and Mannar Junction SH-15",
    legendNote: "Engagement Map · Mannar (1:1 conformal)",
    pxPer100Meters: MANNAR_MAP_META.pxPer100Meters,
    attribution: MANNAR_MAP_META.attribution,
    roads: MANNAR_ROADS,
    waterways: MANNAR_WATERWAYS,
    railways: MANNAR_RAILWAYS,
    buildings: MANNAR_BUILDINGS,
    areas: MANNAR_AREAS,
    churchCoords: { x: MANNAR_LANDMARKS.church.x, y: MANNAR_LANDMARKS.church.y },
    junctionCoords: { x: MANNAR_LANDMARKS.junction.x, y: MANNAR_LANDMARKS.junction.y },
    homeCoords: { x: MANNAR_LANDMARKS.brideHome.x, y: MANNAR_LANDMARKS.brideHome.y },
    homeVariant: "bride",
    drivewayAccessPath: MANNAR_ROUTES.brideDrivewayAccess,
    roadLabels: [
      { text: "PALA – VAIKOM RD · SH-15", x: 676, y: 204, rotate: 35, size: 9.2 },
      { text: "MANNAR CHURCH RD", x: 452, y: 274, rotate: -90, size: 7.6 },
      { text: "MANNAR TEMPLE RD", x: 242, y: 472, rotate: -78, size: 7.8 },
      { text: "SH-42", x: 874, y: 586, rotate: -22, size: 8.2 },
      { text: "PUTHENKALA RD", x: 572, y: 112, rotate: -84, size: 7.4 },
    ],
    secondaryPois: [
      {
        x: MANNAR_LANDMARKS.healthCentre.x,
        y: MANNAR_LANDMARKS.healthCentre.y,
        label: "Health Centre",
        align: "end",
        dx: -8,
        dy: 3,
        color: "#0f766e",
      },
      {
        x: MANNAR_LANDMARKS.lpSchool.x,
        y: MANNAR_LANDMARKS.lpSchool.y,
        label: "Govt LP School",
        align: "middle",
        dx: 0,
        dy: 16,
        color: "#b45309",
      },
      {
        x: MANNAR_LANDMARKS.chapel.x,
        y: MANNAR_LANDMARKS.chapel.y,
        label: "St. George Chapel",
        align: "end",
        dx: -8,
        dy: -2,
        color: "#7c3aed",
      },
    ],
    palms: [
      { x: 148, y: 224, scale: 0.96, lean: 1, delay: 0.3 },
      { x: 186, y: 446, scale: 0.9, lean: -1, delay: 1.4 },
      { x: 834, y: 178, scale: 0.96, lean: -1, delay: 0.8 },
      { x: 912, y: 298, scale: 0.9, lean: 1, delay: 1.9 },
      { x: 752, y: 564, scale: 0.88, lean: 1, delay: 0.6 },
      { x: 388, y: 560, scale: 0.92, lean: -1, delay: 2.2 },
      { x: 888, y: 432, scale: 0.84, lean: 1, delay: 1.1 },
    ],
    canopies: [
      { x: 112, y: 162, scale: 1.12 },
      { x: 120, y: 368, scale: 1.0 },
      { x: 896, y: 116, scale: 1.14 },
      { x: 644, y: 560, scale: 1.02 },
      { x: 126, y: 528, scale: 1.05 },
      { x: 304, y: 174, scale: 0.92 },
    ],
    venues: realEngagementVenues,
    routes: realEngagementRoutes,
  },
};
