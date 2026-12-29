import { describe, expect, it } from "vitest";
import { formatGuestGreeting, getPearlChapelContent } from "@/lib/couple/presentation";
import { parseCustomGuestName, parseInviteSide } from "@/lib/events/scope";

describe("Pearl Chapel side- & ceremony-aware invitation logic", () => {
  it("defaults to bride side with Betrothal & Wedding titles and chronological events", () => {
    const c = getPearlChapelContent();
    expect(c.side).toBe("bride");
    expect(c.scope).toBe("both");
    expect(c.greeting).toBeNull();
    expect(c.eventTitleLabel).toBe("Betrothal & Wedding");
    expect(c.introEyebrow).toBe("You are invited to the Betrothal & Wedding of");
    expect(c.heroEyebrow).toBe("The Betrothal & Wedding of");
    expect(c.heroDateLabel).toBe("16 & 23 January 2027");
    expect(c.firstName).toBe("Christymol James");
    expect(c.secondName).toBe("Joseph George");
    expect(c.events.map((e) => e.id)).toEqual(["betrothal", "wedding"]);
    expect(c.events[0]?.churchImageSrc).toBe("/pearl-chapel/church-betrothal.webp");
    expect(c.events[1]?.churchImageSrc).toBe("/pearl-chapel/church-wedding.webp");
    expect(c.invitationMessage).toContain("Mrs. Lissy James");
    expect(c.compliments).toContain("Sachin George Thomas");
  });

  it("switches name order, host wording, compliments & updated groom address for groom side", () => {
    const c = getPearlChapelContent({
      side: "groom",
      scope: "both",
      customName: "Antony & Family",
    });
    expect(c.greeting).toBe("Dear Antony & Family");
    expect(c.firstName).toBe("Joseph George");
    expect(c.secondName).toBe("Christymol James");
    expect(c.events.map((e) => e.id)).toEqual(["betrothal", "wedding"]);
    expect(c.invitationMessage).toContain("Mr. George Joseph & Mrs. Molly George");
    expect(c.compliments).toEqual(["Thomas George", "Seenamol Thomas"]);
    expect(c.residence.lines).toEqual([
      "Mukalel House",
      "Kurumulloor PO, Kanakkary",
      "Kottayam, Kerala 686632",
    ]);
  });

  it("shows only one ceremony block and church for single-ceremony invites", () => {
    const eng = getPearlChapelContent({ side: "groom", scope: "engagement" });
    expect(eng.eventTitleLabel).toBe("Betrothal");
    expect(eng.events.map((e) => e.id)).toEqual(["betrothal"]);
    expect(eng.events[0]?.mapPreviewSrc).toBe("/images/mannar-map-preview.svg");
    expect(eng.invitationMessage).toContain("occasion of the Betrothal");

    const wed = getPearlChapelContent({ side: "bride", scope: "wedding" });
    expect(wed.eventTitleLabel).toBe("Wedding");
    expect(wed.events.map((e) => e.id)).toEqual(["wedding"]);
    expect(wed.events[0]?.mapPreviewSrc).toBe("/images/kothanalloor-map-preview.svg");
    expect(wed.invitationMessage).toContain("occasion of the Wedding");
  });

  it("combines families and compliments for mutual invitations", () => {
    const m = getPearlChapelContent({ side: "mutual", scope: "both" });
    expect(m.invitationMessage).toContain("together with Mrs. Lissy James");
    expect(m.compliments.length).toBeGreaterThanOrEqual(6);
    expect(m.residence.lines[0]).toContain("Kurumulloor PO, Kanakkary");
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
