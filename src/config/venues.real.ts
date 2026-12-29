import type { RouteConnection, VenueLocation } from "@/config/venues.placeholders";
import {
  KOTHANALLOOR_MAP_META,
  REAL_LANDMARKS,
  REAL_ROUTES,
} from "@/config/kothanalloor-map-data";

/**
 * Verified venue locations resolved directly from the user's Google Maps links
 * and projected onto conformal OpenStreetMap geometry (ODbL).
 *
 * Zero invented landmarks, coordinates, roads, or distances.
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
    pinX: 314,
    pinY: 186,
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
    pinX: 406,
    pinY: 412,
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
    pinX: 706,
    pinY: 232,
    imageSrc: null,
    imageAlt: null,
    routeBadge: "Turnoff on SH-15",
    parkingNotes:
      "Landmark junction on SH-15 beside Nambiyakulam Bus Stop. Do not park on the highway — proceed ~317 m west to the parish grounds.",
    arrivalNotes:
      "From SH-15 (Ettumanoor–Ernakulam Road), turn onto the approach road at Nambiyakulam Junction, continue ~176 m southwest to the fork, and bear right ~141 m northwest toward St. Thomas Mount Church.",
    isPrimary: false,
    isPlaceholder: false,
  },
] as const;

export const realWeddingRoutes: readonly RouteConnection[] = [
  {
    id: "junction-to-church",
    fromId: "junction",
    toId: "church",
    label: "From Nambiyakulam Jn",
    distanceLabel: `${KOTHANALLOOR_MAP_META.junctionToChurchRoadMeters} m · ~1 min drive`,
    kind: "primary",
    pathD: REAL_ROUTES.junctionToChurch,
    labelX: 590,
    labelY: 362,
  },
  {
    id: "church-to-hall",
    fromId: "church",
    toId: "reception",
    label: "Parish Hall Walk",
    distanceLabel: `~${KOTHANALLOOR_MAP_META.churchToHallRoadMeters} m lane`,
    kind: "secondary",
    pathD: REAL_ROUTES.churchToHall,
    labelX: 406,
    labelY: 300,
  },
] as const;
