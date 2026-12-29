import type { VenueLocation } from "@/config/venues.placeholders";

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
}

export interface NavigationLinks {
  readonly googleMaps: string | null;
  readonly appleMaps: string | null;
  readonly waze: string | null;
}

export function hasValidCoordinates(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
): latitude is number {
  return (
    typeof latitude === "number" &&
    typeof longitude === "number" &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

/**
 * Computes great-circle (straight-line) distance in kilometers using the
 * Haversine formula ONLY when both points have verified numeric coordinates.
 * Never fabricates road distance or driving time.
 */
export function computeHaversineKm(
  a: Pick<VenueLocation, "latitude" | "longitude"> | null | undefined,
  b: Pick<VenueLocation, "latitude" | "longitude"> | null | undefined,
): number | null {
  if (!a || !b) return null;
  if (!hasValidCoordinates(a.latitude, a.longitude) || !hasValidCoordinates(b.latitude, b.longitude)) {
    return null;
  }

  const earthRadiusKm = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude! - a.longitude!);

  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const sinHalfLat = Math.sin(dLat / 2);
  const sinHalfLon = Math.sin(dLon / 2);
  const h =
    sinHalfLat * sinHalfLat + Math.cos(lat1) * Math.cos(lat2) * sinHalfLon * sinHalfLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
  return Math.round(earthRadiusKm * c * 10) / 10;
}

export function formatCoordinates(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
): string | null {
  if (!hasValidCoordinates(latitude, longitude)) return null;
  const latDir = latitude >= 0 ? "N" : "S";
  const lonDir = longitude! >= 0 ? "E" : "W";
  return `${Math.abs(latitude).toFixed(4)}° ${latDir}, ${Math.abs(longitude!).toFixed(4)}° ${lonDir}`;
}

function cleanAddress(address: string | null | undefined): string | null {
  if (!address) return null;
  const trimmed = address.trim();
  if (!trimmed || trimmed.startsWith("[")) return null;
  return trimmed;
}

function safeHttpsUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

/**
 * Generates safe HTTPS deep links for Google Maps, Apple Maps, and Waze.
 * Prefers a verified venue `googleMapsUrl` when supplied. Returns null entries
 * when neither verified coordinates nor a real address are configured.
 */
export function buildNavigationLinks(
  venue: Pick<VenueLocation, "latitude" | "longitude" | "address" | "googleMapsUrl">,
): NavigationLinks {
  const validCoords = hasValidCoordinates(venue.latitude, venue.longitude);
  const address = cleanAddress(venue.address);
  const explicitGoogleUrl = safeHttpsUrl(venue.googleMapsUrl);

  if (validCoords) {
    const coordParam = `${venue.latitude.toFixed(6)},${venue.longitude!.toFixed(6)}`;
    return {
      googleMaps:
        explicitGoogleUrl ??
        `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(coordParam)}`,
      appleMaps: `https://maps.apple.com/?daddr=${encodeURIComponent(coordParam)}`,
      waze: `https://waze.com/ul?ll=${encodeURIComponent(coordParam)}&navigate=yes`,
    };
  }

  if (explicitGoogleUrl && !address) {
    return {
      googleMaps: explicitGoogleUrl,
      appleMaps: null,
      waze: null,
    };
  }

  if (address) {
    const encoded = encodeURIComponent(address);
    return {
      googleMaps:
        explicitGoogleUrl ??
        `https://www.google.com/maps/dir/?api=1&destination=${encoded}`,
      appleMaps: `https://maps.apple.com/?daddr=${encoded}`,
      waze: `https://waze.com/ul?q=${encoded}&navigate=yes`,
    };
  }

  return {
    googleMaps: null,
    appleMaps: null,
    waze: null,
  };
}

export function isMapDataAvailable(venues: readonly VenueLocation[]): boolean {
  return (
    venues.length > 0 &&
    venues.every((v) => Number.isFinite(v.svgX) && Number.isFinite(v.svgY))
  );
}

export function clampZoom(zoom: number, minZoom: number = 1, maxZoom: number = 2.8): number {
  if (!Number.isFinite(zoom)) return minZoom;
  return Math.min(maxZoom, Math.max(minZoom, Math.round(zoom * 100) / 100));
}

export function clampPanOffset(
  x: number,
  y: number,
  zoom: number,
  viewportWidth: number,
  viewportHeight: number,
): { x: number; y: number } {
  if (zoom <= 1 || viewportWidth <= 0 || viewportHeight <= 0) {
    return { x: 0, y: 0 };
  }
  const maxOffsetX = (viewportWidth * (zoom - 1)) / 2;
  const maxOffsetY = (viewportHeight * (zoom - 1)) / 2;
  return {
    x: Math.max(-maxOffsetX, Math.min(maxOffsetX, x)),
    y: Math.max(-maxOffsetY, Math.min(maxOffsetY, y)),
  };
}
