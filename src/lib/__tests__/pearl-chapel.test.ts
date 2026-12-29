import { describe, expect, it } from "vitest";
import { formatGuestGreeting, getPearlChapelContent } from "@/lib/couple/presentation";
import { parseCustomGuestName, parseInviteSide } from "@/lib/events/scope";

describe("Pearl Chapel side- & ceremony-aware invitation logic", () => {
  it("defaults to bride side with Betrothal featured and no greeting", () => {
    const c = getPearlChapelContent();
    expect(c.side).toBe("bride");
    expect(c.scope).toBe("both");
    expect(c.greeting).toBeNull();
    expect(c.firstName).toBe("Christymol James");
    expect(c.secondName).toBe("Joseph George");
    expect(c.mainEvent.id).toBe("betrothal");
    expect(c.mainEvent.venueName).toContain("St. Mary");
    expect(c.celebrations.map((i) => i.title)).toEqual(["Wedding", "Wedding Reception"]);
    expect(c.invitationMessage).toContain("Mrs. Lissy James");
    expect(c.compliments).toContain("Sachin George Thomas");
  });

  it("switches name order, host wording, main event, compliments & residence for groom side", () => {
    const c = getPearlChapelContent({ side: "groom", scope: "both", customName: "Antony & Family" });
    expect(c.greeting).toBe("Dear Antony & Family");
    expect(c.firstName).toBe("Joseph George");
    expect(c.secondName).toBe("Christymol James");
    expect(c.mainEvent.id).toBe("wedding");
    expect(c.mainEvent.venueName).toContain("St. Thomas");
    expect(c.celebrations.map((i) => i.title)).toEqual(["Betrothal", "Betrothal Reception"]);
    expect(c.invitationMessage).toContain("Mr. George Joseph & Mrs. Molly George");
    expect(c.compliments).toEqual(["Thomas George", "Seenamol Thomas"]);
    expect(c.residence.lines[0]).toBe("Mukalel House");
  });

  it("hides secondary celebrations and pins location for single-ceremony invites", () => {
    const eng = getPearlChapelContent({ side: "groom", scope: "engagement" });
    expect(eng.mainEvent.id).toBe("betrothal");
    expect(eng.defaultMapKey).toBe("engagement");
    expect(eng.celebrations).toEqual([]);
    expect(eng.invitationMessage).toContain("occasion of the Betrothal");

    const wed = getPearlChapelContent({ side: "bride", scope: "wedding" });
    expect(wed.mainEvent.id).toBe("wedding");
    expect(wed.defaultMapKey).toBe("wedding");
    expect(wed.celebrations).toEqual([]);
    expect(wed.invitationMessage).toContain("occasion of the Wedding");
  });

  it("combines families and compliments for mutual invitations", () => {
    const m = getPearlChapelContent({ side: "mutual", scope: "both" });
    expect(m.invitationMessage).toContain("together with Mrs. Lissy James");
    expect(m.compliments.length).toBeGreaterThanOrEqual(6);
  });

  it("formats guest greeting cleanly without duplicating Dear", () => {
    expect(formatGuestGreeting("Joseph & Family")).toBe("Dear Joseph & Family");
    expect(formatGuestGreeting("Dear Joseph & Family")).toBe("Dear Joseph & Family");
    expect(formatGuestGreeting("   ")).toBeNull();
    expect(parseInviteSide("groom")).toBe("groom");
    expect(parseInviteSide("unknown", "bride")).toBe("bride");
    expect(parseCustomGuestName("  Mathew  ", undefined)).toBe("Mathew");
  });
});
