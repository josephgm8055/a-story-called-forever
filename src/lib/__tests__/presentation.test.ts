import { describe, expect, it } from "vitest";
import { getCouplePresentation } from "@/lib/couple/presentation";
import { selectEventIdsForScope } from "@/lib/dal/ensureEvents";

describe("side-aware couple presentation", () => {
  it("shows groom parents only, groom first, and Thomas & Seenamol for groom-side invitations", () => {
    const view = getCouplePresentation("groom");
    expect(view.firstName).toBe("Joseph George");
    expect(view.secondName).toBe("Christymol James");
    expect(view.monogram).toBe("J·C");
    expect(view.parentsList).toHaveLength(1);
    expect(view.parentsList[0]).toContain("Mukalel");
    expect(view.compliments).toEqual(["Thomas George", "Seenamol Thomas"]);
  });

  it("shows bride parents only, bride first, and bride-side compliments list", () => {
    const view = getCouplePresentation("bride");
    expect(view.firstName).toBe("Christymol James");
    expect(view.secondName).toBe("Joseph George");
    expect(view.monogram).toBe("C·J");
    expect(view.parentsList).toHaveLength(1);
    expect(view.parentsList[0]).toContain("CV James");
    expect(view.parentsList[0]).toContain("Chakkalayil");
    expect(view.compliments).toEqual([
      "Sachin George Thomas",
      "Prestymol James",
      "Aiden Thomas Sachin",
      "Adam Thomas Sachin",
    ]);
  });

  it("shows both families and groom first for mutual invitations", () => {
    const view = getCouplePresentation("mutual");
    expect(view.firstName).toBe("Joseph George");
    expect(view.secondName).toBe("Christymol James");
    expect(view.monogram).toBe("J·C");
    expect(view.parentsList).toHaveLength(2);
    expect(view.parentsList[0]).toContain("Mukalel");
    expect(view.parentsList[1]).toContain("Chakkalayil");
    expect(view.compliments).toEqual(["Thomas George", "Seenamol Thomas"]);
  });
});

describe("selectEventIdsForScope", () => {
  const sample = [
    { id: "e-bet", slug: "betrothal", event_type: "betrothal", title: "Betrothal" },
    { id: "e-mat", slug: "holy-matrimony", event_type: "holy_matrimony", title: "Matrimony" },
    { id: "e-rec", slug: "reception", event_type: "reception", title: "Reception" },
  ];

  it("maps engagement, wedding, and both scopes to exact event IDs", () => {
    expect(selectEventIdsForScope(sample, "engagement")).toEqual(["e-bet"]);
    expect(selectEventIdsForScope(sample, "wedding")).toEqual(["e-mat", "e-rec"]);
    expect(selectEventIdsForScope(sample, "both")).toEqual(["e-bet", "e-mat", "e-rec"]);
  });
});
