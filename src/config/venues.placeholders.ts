import type { VenueCategory } from "@/types/domain";

export interface VenueLocation {
  readonly id: string;
  readonly slug: string;
  readonly category: VenueCategory;
  readonly name: string;
  readonly subtitle: string;
  readonly eventLabel: string;
  readonly address: string | null;
  readonly addressPlaceholder: string;
  readonly latitude: number | null;
  readonly longitude: number | null;
  /** Schematic SVG center for building illustration inside the 1000 x 640 canvas. */
  readonly svgX: number;
  readonly svgY: number;
  /** Pin anchor placed cleanly below each building so markers never cover architecture. */
  readonly pinX: number;
  readonly pinY: number;
  readonly imageSrc: string | null;
  readonly imageAlt: string | null;
  readonly parkingNotes: string;
  readonly arrivalNotes: string;
  readonly isPrimary: boolean;
  readonly isPlaceholder: true;
}

export interface RouteConnection {
  readonly id: string;
  readonly fromId: string;
  readonly toId: string;
  readonly label: string;
  readonly kind: "primary" | "secondary";
  /** SVG path `d` attribute inside the 1000 x 640 keepsake canvas. */
  readonly pathD: string;
  /** Approximate label placement coordinates inside the SVG viewBox. */
  readonly labelX: number;
  readonly labelY: number;
}

/**
 * Configurable venue placeholders ONLY.
 *
 * IMPORTANT: No real addresses, coordinates, town names, road numbers,
 * distances, or travel times are fabricated. Populate `address`, `latitude`,
 * and `longitude` with verified venue data (or Supabase `venues` rows).
 */
export const weddingVenues: readonly VenueLocation[] = [
  {
    id: "church",
    slug: "parish-church",
    category: "church",
    name: "[Parish Church Name]",
    subtitle: "Holy Matrimony · Syro-Malabar Qurbana",
    eventLabel: "Ceremony",
    address: null,
    addressPlaceholder: "[Verified Parish Church Street Address, Kerala]",
    latitude: null,
    longitude: null,
    svgX: 290,
    svgY: 360,
    pinX: 290,
    pinY: 398,
    imageSrc: "/images/venue-church-sanctuary.jpg",
    imageAlt:
      "Editorial preview artwork of a historic Kerala Syro-Malabar Catholic parish church courtyard with stone cross and coconut palms",
    parkingNotes: "[Confirm church courtyard / overflow parish parking guidance.]",
    arrivalNotes: "[Add confirmed arrival buffer, gate entrance, and accessibility notes.]",
    isPrimary: true,
    isPlaceholder: true,
  },
  {
    id: "reception",
    slug: "reception-venue",
    category: "reception",
    name: "[Reception Venue Name]",
    subtitle: "Wedding Reception & Celebration",
    eventLabel: "Reception",
    address: null,
    addressPlaceholder: "[Verified Reception Hall / Pavilion Address, Kerala]",
    latitude: null,
    longitude: null,
    svgX: 736,
    svgY: 262,
    pinX: 736,
    pinY: 298,
    imageSrc: "/images/venue-reception-pavilion.jpg",
    imageAlt:
      "Editorial preview artwork of a Kerala heritage garden wedding reception pavilion with timber columns, ivory linens, brass lamps, and jasmine",
    parkingNotes: "[Confirm valet / main parking capacity and drop-off bay.]",
    arrivalNotes: "[Add confirmed seating entry and evening dining instructions.]",
    isPrimary: true,
    isPlaceholder: true,
  },
  {
    id: "parking",
    slug: "guest-parking",
    category: "parking",
    name: "[Guest Parking Area]",
    subtitle: "Designated Overflow & Drop-off",
    eventLabel: "Parking",
    address: null,
    addressPlaceholder: "[Verified Parking Ground Address or Gate Note]",
    latitude: null,
    longitude: null,
    svgX: 520,
    svgY: 500,
    pinX: 520,
    pinY: 526,
    imageSrc: null,
    imageAlt: null,
    parkingNotes: "[Replace with confirmed walking/shuttle instructions once assigned.]",
    arrivalNotes: "[Specify separate elderly / accessible drop-off zone if applicable.]",
    isPrimary: false,
    isPlaceholder: true,
  },
  {
    id: "transit",
    slug: "arrival-hub",
    category: "transit",
    name: "[Nearest Station / Airport]",
    subtitle: "Regional Arrival Reference",
    eventLabel: "Arrival",
    address: null,
    addressPlaceholder: "[Verified Airport or Railway Station Name & Code]",
    latitude: null,
    longitude: null,
    svgX: 196,
    svgY: 186,
    pinX: 196,
    pinY: 214,
    imageSrc: null,
    imageAlt: null,
    parkingNotes: "[Optional note for taxi pickup or family transfer coordination.]",
    arrivalNotes: "[No travel time is shown until real origin/destination coordinates are confirmed.]",
    isPrimary: false,
    isPlaceholder: true,
  },
] as const;

export const weddingRoutes: readonly RouteConnection[] = [
  {
    id: "church-to-reception",
    fromId: "church",
    toId: "reception",
    label: "Illustrative Route",
    kind: "primary",
    pathD: "M 290 360 C 378 318, 434 268, 522 288 C 602 306, 650 302, 736 262",
    labelX: 518,
    labelY: 274,
  },
  {
    id: "parking-to-church",
    fromId: "parking",
    toId: "church",
    label: "Access Path",
    kind: "secondary",
    pathD: "M 520 500 C 452 466, 372 448, 322 398 L 290 360",
    labelX: 422,
    labelY: 454,
  },
  {
    id: "transit-to-church",
    fromId: "transit",
    toId: "church",
    label: "Arrival Road",
    kind: "secondary",
    pathD: "M 196 186 C 216 238, 214 278, 246 320 C 264 342, 274 350, 290 360",
    labelX: 234,
    labelY: 264,
  },
] as const;

export const mapViewConfig = {
  width: 1000,
  height: 640,
  minZoom: 1,
  maxZoom: 2.8,
  zoomStep: 0.35,
  legendNote: "Schematic Keepsake Map · Not to scale",
  disclaimerNote:
    "Illustrative artwork only — verified street addresses, real GPS coordinates, and navigation links appear once configured.",
} as const;
