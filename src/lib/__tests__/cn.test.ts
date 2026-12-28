import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils/cn";

describe("cn", () => {
  it("merges conditional classes and resolves Tailwind conflicts", () => {
    expect(cn("px-4 py-2", "px-6", false && "hidden", undefined)).toBe("py-2 px-6");
  });
});
