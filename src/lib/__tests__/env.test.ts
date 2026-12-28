import { describe, expect, it } from "vitest";
import { isSupabaseConfigured, isValidHttpsOrLocalUrl } from "@/config/env";

describe("env configuration helpers", () => {
  it("treats placeholder or empty Supabase values as unconfigured", () => {
    expect(
      isSupabaseConfigured({
        NEXT_PUBLIC_SUPABASE_URL: "PLACEHOLDER_SUPABASE_URL",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "PLACEHOLDER_KEY",
      }),
    ).toBe(false);

    expect(
      isSupabaseConfigured({
        NEXT_PUBLIC_SUPABASE_URL: "",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
      }),
    ).toBe(false);
  });

  it("accepts valid https URLs and rejects insecure external http URLs", () => {
    expect(isValidHttpsOrLocalUrl("https://example.supabase.co")).toBe(true);
    expect(isValidHttpsOrLocalUrl("http://localhost:54321")).toBe(true);
    expect(isValidHttpsOrLocalUrl("http://insecure.example.com")).toBe(false);
    expect(isValidHttpsOrLocalUrl("not-a-url")).toBe(false);
  });

  it("recognizes valid Supabase public configuration", () => {
    expect(
      isSupabaseConfigured({
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test_key",
      }),
    ).toBe(true);
  });
});
