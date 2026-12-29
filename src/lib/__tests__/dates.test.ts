import { describe, expect, it } from "vitest";
import { formatEventDateTime, formatEventTime, getCountdownParts } from "@/lib/utils/dates";

describe("date utilities", () => {
  it("returns null for unconfigured placeholder dates", () => {
    expect(formatEventDateTime(null)).toBeNull();
    expect(formatEventTime(undefined)).toBeNull();
    expect(getCountdownParts(null)).toBeNull();
  });

  it("formats ISO UTC dates in Asia/Kolkata IST", () => {
    // 2027-01-15T05:00:00Z is 10:30 AM IST
    const formatted = formatEventTime("2027-01-15T05:00:00Z", "Asia/Kolkata");
    expect(formatted).toContain("10:30");
    expect(formatted).toMatch(/am/i);
  });

  it("computes remaining countdown parts and clamps past dates to zero", () => {
    const future = getCountdownParts("2027-01-02T01:02:03Z", Date.parse("2027-01-01T00:00:00Z"));
    expect(future).toEqual({ days: 1, hours: 1, minutes: 2, seconds: 3, isComplete: false });

    const past = getCountdownParts("2026-01-01T00:00:00Z", Date.parse("2027-01-01T00:00:00Z"));
    expect(past).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: true });
  });
});
