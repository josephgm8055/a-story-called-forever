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
 * Verified Wedding (Kothanalloor) venues resolved directly from the user's
 * shared Google Maps links and projected 1:1 conformally onto OSM geometry.
 */
export const realWeddingVenues: readonly VenueLocation[] = [
  {
    id: "church",
    slug: "st-thomas-mount-church",
    category: "church",
    name: "St. Thomas Mount Syro-Malabar Catholic Church",
    subtitle: "Holy Matrimony · Kothanalloor",
    eventLabel: "Church",
    address:
      "St. Thomas Mount Syro-Malabar Catholic Church, Kothanalloor, Kanakkary P.O., Kerala 686632",
    addressPlaceholder: "Kothanalloor, Kanakkary P.O., Kerala 686632",
    latitude: REAL_LANDMARKS.church.lat,
    longitude: REAL_LANDMARKS.church.lon,
    googleMapsUrl: "https://maps.app.goo.gl/bwhDvwgFPsxzjsZm9?g_st=ac",
    svgX: REAL_LANDMARKS.church.x,
    svgY: REAL_LANDMARKS.church.y,
    pinX: 336,
    pinY: 132,
    imageSrc: "/images/venue-church-sanctuary.jpg",
    imageAlt:
      "Editorial preview artwork of a historic Kerala Syro-Malabar Catholic parish church courtyard with stone cross and coconut palms",
    routeBadge: `${KOTHANALLOOR_MAP_META.junctionToChurchRoadMeters} m from Nambiyakulam Jn`,
    parkingNotes: "[Confirm parish courtyard & overflow parking guidance before sharing invites.]",
    arrivalNotes:
      "Turn west off Ettumanoor–Ernakulam Road (SH-15) at Nambiyakulam Junction and follow the parish approach road (~317 m).",
    isPrimary: true,
    isPlaceholder: false,
  },
  {
    id: "reception",
    slug: "st-thomas-mount-parish-hall",
    category: "reception",
    name: "St. Thomas Mount Parish Hall",
    subtitle: "Reception · Church Auditorium (PG5M+8G4)",
    eventLabel: "Reception",
    address:
      "PG5M+8G4, St. Thomas Mount Parish Hall, Kothanalloor, Kanakkary, Kerala 686632",
    addressPlaceholder: "Kothanalloor, Kanakkary, Kerala 686632",
    latitude: REAL_LANDMARKS.hall.lat,
    longitude: REAL_LANDMARKS.hall.lon,
    googleMapsUrl: "https://maps.app.goo.gl/1fUPRbLTRvgJvxw79?g_st=ac",
    svgX: REAL_LANDMARKS.hall.x,
    svgY: REAL_LANDMARKS.hall.y,
    pinX: 546,
    pinY: 294,
    imageSrc: "/images/venue-reception-pavilion.jpg",
    imageAlt:
      "Editorial preview artwork of a Kerala heritage garden wedding reception pavilion with timber columns, ivory linens, brass lamps, and jasmine",
    routeBadge: `${KOTHANALLOOR_MAP_META.churchToHallRoadMeters} m road / parish compound`,
    parkingNotes: "[Confirm auditorium parking bays & guest drop-off guidance.]",
    arrivalNotes:
      "Situated directly beside the church on the St. Thomas Mount parish grounds — easy walk right after Holy Matrimony.",
    isPrimary: true,
    isPlaceholder: false,
  },
  {
    id: "groom-home",
    slug: "groom-home-kothanalloor",
    category: "home",
    name: "Groom's Home (Joseph George)",
    subtitle: "Family Residence · Vedagiri–Nambiyakulam Rd",
    eventLabel: "Groom's Home",
    address:
      "Vedagiri–Nambiyakulam Road, Kothanalloor, Kanakkary, Kerala 686632",
    addressPlaceholder: "Add house / Tharavad name & directions",
    latitude: REAL_LANDMARKS.groomHome.lat,
    longitude: REAL_LANDMARKS.groomHome.lon,
    googleMapsUrl: "https://maps.app.goo.gl/gCJFgbxyknnRquxk7?g_st=ac",
    svgX: REAL_LANDMARKS.groomHome.x,
    svgY: REAL_LANDMARKS.groomHome.y,
    pinX: 162,
    pinY: 468,
    imageSrc: null,
    imageAlt: null,
    routeBadge: `${KOTHANALLOOR_MAP_META.junctionToGroomHomeRoadMeters} m from Jn · ${KOTHANALLOOR_MAP_META.churchToGroomHomeRoadMeters} m from Church`,
    parkingNotes: "[Confirm family residence gate access & lane parking notes.]",
    arrivalNotes:
      "Follow Vedagiri–Nambiyakulam Road south-west from Nambiyakulam Junction (~970 m drive) or straight down from the parish fork (~935 m).",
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
      "Landmark junction on SH-15 beside Nambiyakulam Bus Stop. Do not park on the highway — proceed west to the parish or Vedagiri Rd to Groom's Home.",
    arrivalNotes:
      "From SH-15 (Ettumanoor–Ernakulam Road), turn off at Nambiyakulam Junction: right at the fork leads to St. Thomas Mount Church (~317 m), continuing south-west on Vedagiri–Nambiyakulam Road reaches Groom's Home (~970 m).",
    isPrimary: false,
    isPlaceholder: false,
  },
] as const;

export const realWeddingRoutes: readonly RouteConnection[] = [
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
    id: "junction-to-groom-home",
    fromId: "junction",
    toId: "groom-home",
    label: "Junction → Groom's Home",
    distanceLabel: `${KOTHANALLOOR_MAP_META.junctionToGroomHomeRoadMeters} m · ~2 min drive`,
    kind: "primary",
    pathD: REAL_ROUTES.junctionToGroomHome,
    labelX: 462,
    labelY: 422,
  },
  {
    id: "church-to-groom-home",
    fromId: "church",
    toId: "groom-home",
    label: "Church → Groom's Home",
    distanceLabel: `${KOTHANALLOOR_MAP_META.churchToGroomHomeRoadMeters} m · ~2 min drive`,
    kind: "secondary",
    pathD: REAL_ROUTES.churchToGroomHome,
    labelX: 392,
    labelY: 368,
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
 */
export const realEngagementVenues: readonly VenueLocation[] = [
  {
    id: "mannar-church",
    slug: "st-marys-mount-church-mannar",
    category: "church",
    name: "St. Mary's Mount Syro-Malabar Church",
    subtitle: "Betrothal (Manassammatham) · Mannar, Poozhikol",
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
    imageAlt:
      "Editorial preview artwork of a historic Kerala Syro-Malabar Catholic parish church courtyard",
    routeBadge: `${MANNAR_MAP_META.junctionToChurchRoadMeters} m from Mannar Jn`,
    parkingNotes: "[Confirm St. Mary's Mount parish courtyard & hall parking.]",
    arrivalNotes:
      "Turn south off Pala–Vaikom Road (SH-15) at Mannar Junction onto Mannar Church Road and proceed ~293 m to St. Mary's Mount Church.",
    isPrimary: true,
    isPlaceholder: false,
  },
  {
    id: "bride-home",
    slug: "bride-home-mannar",
    category: "home",
    name: "Bride's Home (Christymol James)",
    subtitle: "Family Residence · Mannar, Poozhikol",
    eventLabel: "Bride's Home",
    address: "Mannar, Poozhikol, Kaduthuruthy, Kerala 686604",
    addressPlaceholder: "Add house / Tharavad name & directions",
    latitude: MANNAR_LANDMARKS.brideHome.lat,
    longitude: MANNAR_LANDMARKS.brideHome.lon,
    googleMapsUrl: "https://maps.app.goo.gl/t1NzvvnWFM5v8WxdA?g_st=ac",
    svgX: MANNAR_LANDMARKS.brideHome.x,
    svgY: MANNAR_LANDMARKS.brideHome.y,
    pinX: 288,
    pinY: 340,
    imageSrc: null,
    imageAlt: null,
    routeBadge: `${MANNAR_MAP_META.junctionToBrideHomeRoadMeters} m drive from Jn · short local lane`,
    parkingNotes: "[Confirm residence lane parking & guest drop-off guidance.]",
    arrivalNotes:
      "From SH-15 at Mannar Junction, follow the signed local road south (~860 m drive). A short final lane (~40 m) connects the mapped road directly to the house pin.",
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
      "Main highway bus stop & junction on SH-15 (Pala–Vaikom Road). Continue south onto Mannar Church Road for the church or east/south toward Bride's Home.",
    arrivalNotes:
      "Located directly on SH-15 beside Health Centre Mannar and the Mannar bus stops — ~293 m straight down Mannar Church Road to St. Mary's Mount Church.",
    isPrimary: false,
    isPlaceholder: false,
  },
] as const;

export const realEngagementRoutes: readonly RouteConnection[] = [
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
    id: "mannar-jn-to-bride-home",
    fromId: "mannar-junction",
    toId: "bride-home",
    label: "Mannar Jn → Bride's Home",
    distanceLabel: `${MANNAR_MAP_META.junctionToBrideHomeRoadMeters} m · ~2 min drive`,
    kind: "primary",
    pathD: MANNAR_ROUTES.junctionToBrideHome,
    labelX: 696,
    labelY: 506,
  },
  {
    id: "mannar-church-to-bride-home",
    fromId: "mannar-church",
    toId: "bride-home",
    label: "Church → Bride's Home",
    distanceLabel: `${MANNAR_MAP_META.churchToBrideHomeRoadMeters} m · ~3 min drive`,
    kind: "secondary",
    pathD: MANNAR_ROUTES.churchToBrideHome,
    labelX: 528,
    labelY: 520,
  },
] as const;

export const ATLAS_MAPS: Record<EventMapKey, AtlasMapConfig> = {
  wedding: {
    key: "wedding",
    tabLabel: "Wedding · Kothanalloor",
    shortLocation: "Kothanalloor · Kanakkary",
    cartoucheTitle: "Kothanalloor · Nambiyakulam",
    cartoucheSubtitle: "WEDDING · ST. THOMAS MOUNT & GROOM'S HOME",
    ariaLabel:
      "Vibrant true-scale illustrated area map of Kothanalloor and Nambiyakulam Junction showing Ettumanoor-Ernakulam Road SH-15, driving routes to St. Thomas Mount Syro-Malabar Catholic Church, St. Thomas Mount Parish Hall, and the Groom's Home",
    legendNote: "Wedding Map · Kothanalloor (1:1 conformal)",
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
    cartoucheTitle: "Mannar · Poozhikol",
    cartoucheSubtitle: "ENGAGEMENT · ST. MARY'S MOUNT & BRIDE'S HOME",
    ariaLabel:
      "Vibrant true-scale illustrated area map of Mannar, Poozhikol showing Pala-Vaikom Road SH-15, driving routes from Mannar Junction to St. Mary's Mount Syro-Malabar Church and the Bride's Home",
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
