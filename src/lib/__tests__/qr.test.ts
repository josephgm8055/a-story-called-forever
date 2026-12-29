import { describe, expect, it } from "vitest";
import {
  generateQrDataUrl,
  generateQrPngBuffer,
  generateQrSvg,
} from "@/lib/qr/generate";

describe("QR code generator", () => {
  const sampleUrl = "https://example.com/invite/TestTokenValue1234567890";

  it("produces branded obsidian/ivory SVG markup", async () => {
    const svg = await generateQrSvg(sampleUrl);
    expect(svg).toContain("<svg");
    expect(svg.toLowerCase()).toContain("#242923");
    expect(svg.toLowerCase()).toContain("#f8f4ec");
  });

  it("produces valid PNG data URLs and buffers", async () => {
    const dataUrl = await generateQrDataUrl(sampleUrl);
    expect(dataUrl.startsWith("data:image/png;base64,")).toBe(true);

    const png = await generateQrPngBuffer(sampleUrl);
    // PNG magic bytes: 89 50 4E 47
    expect(png[0]).toBe(0x89);
    expect(png[1]).toBe(0x50);
    expect(png[2]).toBe(0x4e);
    expect(png[3]).toBe(0x47);
  });
});
