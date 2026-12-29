import { describe, expect, it } from "vitest";
import {
  buildNavigationLinks,
  clampPanOffset,
  clampZoom,
  computeHaversineKm,
  formatCoordinates,
  hasValidCoordinates,
  isMapDataAvailable,
} from "@/lib/maps/geo";
import { weddingVenues } from "@/config/venues.placeholders";

describe("maps geo helpers", () => {
  it("validates coordinates strictly and rejects nulls or out-of-range values", () => {
    expect(hasValidCoordinates(9.5916, 76.5222)).toBe(true);
    expect(hasValidCoordinates(null, 76.5)).toBe(false);
    expect(hasValidCoordinates(95, 76.5)).toBe(false);
    expect(hasValidCoordinates(10, 190)).toBe(false);
    expect(formatCoordinates(null, null)).toBeNull();
    expect(formatCoordinates(9.5916, 76.5222)).toBe("9.5916° N, 76.5222° E");
  });

  it("returns null Haversine distance when coordinates are unconfigured and computes accurately when present", () => {
    expect(
      computeHaversineKm(
        { latitude: null, longitude: null },
        { latitude: 9.5916, longitude: 76.5222 },
      ),
    ).toBeNull();

    // Approximate straight-line distance between two known test coordinates
    const dist = computeHaversineKm(
      { latitude: 9.9312, longitude: 76.2673 },
      { latitude: 9.5916, longitude: 76.5222 },
    );
    expect(dist).not.toBeNull();
    expect(dist!).toBeGreaterThan(45);
    expect(dist!).toBeLessThan(50);
  });

  it("builds no fake navigation links for placeholder venues and valid HTTPS links when configured", () => {
    expect(
      buildNavigationLinks({
        latitude: null,
        longitude: null,
        address: "[Placeholder Address]",
      }),
    ).toEqual({ googleMaps: null, appleMaps: null, waze: null });

    const coordLinks = buildNavigationLinks({
      latitude: 9.5916,
      longitude: 76.5222,
      address: null,
    });
    expect(coordLinks.googleMaps).toContain("https://www.google.com/maps/dir/?api=1&destination=");
    expect(coordLinks.appleMaps).toContain("https://maps.apple.com/?daddr=");
    expect(coordLinks.waze).toContain("https://waze.com/ul?ll=");

    const addressLinks = buildNavigationLinks({
      latitude: null,
      longitude: null,
      address: "Example Road, Kerala",
    });
    expect(addressLinks.googleMaps).toContain("Example%20Road");
  });

  it("validates map availability and clamps pan/zoom cleanly", () => {
    expect(isMapDataAvailable([])).toBe(false);
    expect(isMapDataAvailable(weddingVenues)).toBe(true);
    expect(clampZoom(5, 1, 2.8)).toBe(2.8);
    expect(clampZoom(0.2, 1, 2.8)).toBe(1);
    expect(clampPanOffset(120, -90, 1, 400, 300)).toEqual({ x: 0, y: 0 });
    expect(clampPanOffset(500, -500, 2, 400, 300)).toEqual({ x: 200, y: -150 });
  });
});
