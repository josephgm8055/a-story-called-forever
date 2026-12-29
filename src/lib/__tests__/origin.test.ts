import { describe, expect, it } from "vitest";
import { resolveRequestOrigin } from "@/lib/http/origin";

describe("resolveRequestOrigin", () => {
  it("uses x-forwarded-host over static env fallback with https", () => {
    const req = new Request("http://internal:3000/api/admin/households", {
      headers: {
        "x-forwarded-host": "a-story-called-forever.vercel.app",
        "x-forwarded-proto": "https",
      },
    });
    expect(resolveRequestOrigin(req)).toBe("https://a-story-called-forever.vercel.app");
  });

  it("handles multiple comma-separated proxy headers and custom domains", () => {
    const req = new Request("http://internal:3000/api/qr", {
      headers: {
        "x-forwarded-host": "josephandchristy.in, proxy.internal",
        "x-forwarded-proto": "https, http",
      },
    });
    expect(resolveRequestOrigin(req)).toBe("https://josephandchristy.in");
  });

  it("supports localhost development origins on http", () => {
    const req = new Request("http://localhost:3000/api/admin/households", {
      headers: { host: "localhost:3000" },
    });
    expect(resolveRequestOrigin(req)).toBe("http://localhost:3000");
  });

  it("rejects malformed host headers and falls back to request url origin", () => {
    const req = new Request("https://a-story-called-forever.vercel.app/api/qr", {
      headers: { "x-forwarded-host": "evil.com/phish@fake" },
    });
    expect(resolveRequestOrigin(req)).toBe("https://a-story-called-forever.vercel.app");
  });
});
