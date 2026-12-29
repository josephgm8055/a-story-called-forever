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
import { realWeddingVenues } from "@/config/venues.real";

describe("maps geo helpers", () => {
  it("validates coordinates strictly and rejects nulls or out-of-range values", () => {
    expect(hasValidCoordinates(9.7086218, 76.5331087)).toBe(true);
    expect(hasValidCoordinates(null, 76.5)).toBe(false);
    expect(hasValidCoordinates(95, 76.5)).toBe(false);
    expect(hasValidCoordinates(10, 190)).toBe(false);
    expect(formatCoordinates(null, null)).toBeNull();
    expect(formatCoordinates(9.7086218, 76.5331087)).toBe("9.7086° N, 76.5331° E");
  });

  it("returns null Haversine distance when coordinates are unconfigured and computes accurately when present", () => {
    expect(
      computeHaversineKm(
        { latitude: null, longitude: null },
        { latitude: 9.7086218, longitude: 76.5331087 },
      ),
    ).toBeNull();

    // Real St. Thomas Mount Church <-> Parish Hall (~0.1 km compound distance)
    const dist = computeHaversineKm(realWeddingVenues[0], realWeddingVenues[1]);
    expect(dist).not.toBeNull();
    expect(dist!).toBeLessThan(0.2);
  });

  it("prefers verified Google Maps share URLs and rejects insecure protocols", () => {
    expect(
      buildNavigationLinks({
        latitude: null,
        longitude: null,
        address: "[Placeholder Address]",
        googleMapsUrl: "javascript:alert(1)",
      }),
    ).toEqual({ googleMaps: null, appleMaps: null, waze: null });

    const realChurch = realWeddingVenues[0]!;
    const links = buildNavigationLinks(realChurch);
    expect(links.googleMaps).toBe("https://maps.app.goo.gl/bwhDvwgFPsxzjsZm9?g_st=ac");
    expect(links.appleMaps).toContain("https://maps.apple.com/?daddr=");
    expect(links.waze).toContain("https://waze.com/ul?ll=");

    const addressLinks = buildNavigationLinks({
      latitude: null,
      longitude: null,
      address: "Example Road, Kerala",
    });
    expect(addressLinks.googleMaps).toContain("Example%20Road");
  });

  it("validates real map data availability and clamps pan/zoom cleanly", () => {
    expect(isMapDataAvailable([])).toBe(false);
    expect(isMapDataAvailable(realWeddingVenues)).toBe(true);
    expect(clampZoom(5, 1, 3.0)).toBe(3.0);
    expect(clampZoom(0.2, 1, 3.0)).toBe(1);
    expect(clampPanOffset(120, -90, 1, 400, 300)).toEqual({ x: 0, y: 0 });
    expect(clampPanOffset(500, -500, 2, 400, 300)).toEqual({ x: 200, y: -150 });
  });
});
