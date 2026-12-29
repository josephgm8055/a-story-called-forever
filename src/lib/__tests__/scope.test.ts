import { describe, expect, it } from "vitest";
import {
  appendEventScopeQuery,
  deriveInviteScopeFromEvents,
  parseEventScope,
  resolveEffectiveInviteScope,
} from "@/lib/events/scope";

describe("event scope helpers", () => {
  it("parses valid query params and defaults omitted/unknown values to both", () => {
    expect(parseEventScope("engagement")).toBe("engagement");
    expect(parseEventScope("wedding")).toBe("wedding");
    expect(parseEventScope("both")).toBe("both");
    expect(parseEventScope(undefined)).toBe("both");
    expect(parseEventScope("unknown")).toBe("both");
    expect(parseEventScope(["engagement"])).toBe("engagement");
  });

  it("derives scope from assigned DB events and prevents query tampering", () => {
    const engOnly = [{ eventType: "betrothal", slug: "betrothal" }];
    const wedOnly = [
      { eventType: "holy_matrimony", slug: "holy-matrimony" },
      { eventType: "reception", slug: "reception" },
    ];
    const both = [...engOnly, ...wedOnly];

    expect(deriveInviteScopeFromEvents(engOnly)).toBe("engagement");
    expect(deriveInviteScopeFromEvents(wedOnly)).toBe("wedding");
    expect(deriveInviteScopeFromEvents(both)).toBe("both");

    // DB scope locks guest even if URL asks for the other ceremony
    expect(resolveEffectiveInviteScope("wedding", engOnly)).toBe("engagement");
    expect(resolveEffectiveInviteScope("engagement", wedOnly)).toBe("wedding");
    // Multi-event household honors explicit URL view or defaults to both
    expect(resolveEffectiveInviteScope("wedding", both)).toBe("wedding");
    expect(resolveEffectiveInviteScope(undefined, both)).toBe("both");
  });

  it("formats invite path query strings cleanly", () => {
    expect(appendEventScopeQuery("/invite/abc123", "both")).toBe("/invite/abc123");
    expect(appendEventScopeQuery("/invite/abc123", "engagement")).toBe(
      "/invite/abc123?event=engagement",
    );
    expect(appendEventScopeQuery("/invite/abc123", "wedding")).toBe(
      "/invite/abc123?event=wedding",
    );
  });
});
