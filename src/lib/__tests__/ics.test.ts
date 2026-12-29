import { describe, expect, it } from "vitest";
import { buildIcsContent } from "@/lib/calendar/ics";

describe("buildIcsContent", () => {
  it("produces RFC 5545 calendar output with escaped characters and UTC stamps", () => {
    const ics = buildIcsContent({
      uid: "test-uid-1",
      title: "Holy Matrimony, Parish",
      description: "Line one\nLine two; details",
      location: "Parish Hall, Kerala",
      startsAtIso: "2027-01-15T05:00:00Z",
      endsAtIso: "2027-01-15T07:00:00Z",
    });

    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("DTSTART:20270115T050000Z");
    expect(ics).toContain("DTEND:20270115T070000Z");
    expect(ics).toContain("SUMMARY:Holy Matrimony\\, Parish");
    expect(ics).toContain("DESCRIPTION:Line one\\nLine two\\; details");
    expect(ics).toContain("END:VCALENDAR");
  });
});
