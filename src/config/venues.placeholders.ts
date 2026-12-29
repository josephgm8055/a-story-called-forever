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
  readonly googleMapsUrl?: string | null;
  /** Exact projected SVG anchor inside the 1000 x 640 conformal canvas. */
  readonly svgX: number;
  readonly svgY: number;
  /** Offset medallion pin position connected to (svgX, svgY) with a delicate leader stem. */
  readonly pinX: number;
  readonly pinY: number;
  readonly imageSrc: string | null;
  readonly imageAlt: string | null;
  readonly routeBadge?: string | null;
  readonly parkingNotes: string;
  readonly arrivalNotes: string;
  readonly isPrimary: boolean;
  readonly isPlaceholder: boolean;
}

export type EventMapKey = "wedding" | "engagement";

export interface RouteConnection {
  readonly id: string;
  readonly fromId: string;
  readonly toId: string;
  readonly label: string;
  readonly distanceLabel?: string;
  readonly kind: "primary" | "secondary";
  /** SVG path `d` attribute inside the 1000 x 640 keepsake canvas. */
  readonly pathD: string;
  /** Approximate label placement coordinates inside the SVG viewBox. */
  readonly labelX: number;
  readonly labelY: number;
}

export const mapViewConfig = {
  width: 1000,
  height: 640,
  minZoom: 1,
  maxZoom: 3.0,
  zoomStep: 0.4,
  legendNote: "True-Scale Area Map · Kothanalloor & Mannar (1:1 conformal)",
  disclaimerNote:
    "Real road, building, paddy, and waterway geometry © OpenStreetMap contributors; driving routes computed via OSRM from the verified Google Maps pins shared by the couple.",
} as const;
