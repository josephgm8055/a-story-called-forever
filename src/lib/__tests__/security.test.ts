import { describe, expect, it } from "vitest";
import {
  escapeCsvCell,
  generateInvitationToken,
  getTokenHint,
  hashClientIdentifier,
  hashInvitationToken,
  safeTimingEqual,
  sanitizeInviteSlug,
} from "@/lib/security/crypto";
import {
  detectImageMimeFromBytes,
  isSafeStoragePath,
  MAX_GUEST_UPLOAD_BYTES,
} from "@/lib/security/files";
import {
  announcementSchema,
  blessingSubmitSchema,
  galleryUploadRequestSchema,
  householdCreateSchema,
  qrRequestSchema,
  rsvpSubmitSchema,
} from "@/lib/validators/backend";

describe("security crypto helpers", () => {
  it("generates high-entropy URL-safe invitation tokens and deterministic HMAC hashes", () => {
    const tokenA = generateInvitationToken();
    const tokenB = generateInvitationToken();
    expect(tokenA).not.toBe(tokenB);
    expect(tokenA).toMatch(/^[A-Za-z0-9_-]{24}$/);

    const slugged = generateInvitationToken("George & Family");
    expect(sanitizeInviteSlug("George & Family")).toBe("george-family");
    expect(slugged).toMatch(/^george-family-[A-Za-z0-9_-]{22}$/);
    expect(
      qrRequestSchema.safeParse({
        path: `/invite/${slugged}?event=wedding`,
        format: "svg",
      }).success,
    ).toBe(true);

    const hashA = hashInvitationToken(tokenA, "test-pepper-secret-1234");
    const hashA2 = hashInvitationToken(tokenA, "test-pepper-secret-1234");
    const hashDifferentPepper = hashInvitationToken(tokenA, "other-pepper-secret-5678");

    expect(hashA).toMatch(/^[a-f0-9]{64}$/);
    expect(hashA).toBe(hashA2);
    expect(hashA).not.toBe(hashDifferentPepper);
    expect(hashA).not.toContain(tokenA);
    expect(getTokenHint(tokenA)).toBe(`${tokenA.slice(0, 4)}…`);
  });

  it("hashes client identifiers deterministically per scope", () => {
    const ipHash = hashClientIdentifier("203.0.113.10", "blessing", "salt-value-123456");
    const otherScope = hashClientIdentifier("203.0.113.10", "amen", "salt-value-123456");
    expect(ipHash).toMatch(/^[a-f0-9]{64}$/);
    expect(ipHash).not.toBe(otherScope);
    expect(safeTimingEqual(ipHash, ipHash)).toBe(true);
    expect(safeTimingEqual(ipHash, otherScope)).toBe(false);
    expect(safeTimingEqual("short", "longer")).toBe(false);
  });

  it("neutralizes spreadsheet formula injection in CSV exports", () => {
    expect(escapeCsvCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(escapeCsvCell("+1+1")).toBe("'+1+1");
    expect(escapeCsvCell("-10")).toBe("'-10");
    expect(escapeCsvCell("@SUM(A1:A2)")).toBe("'@SUM(A1:A2)");
    expect(escapeCsvCell('Hello, "World"')).toBe('"Hello, ""World"""');
    expect(escapeCsvCell(null)).toBe("");
  });
});

describe("file signature and path security", () => {
  it("detects valid JPEG, PNG, and WebP magic bytes and rejects spoofed payloads", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const png = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
    ]);
    const webp = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
    ]);
    const svgSpoof = new TextEncoder().encode("<svg onload=alert(1)></svg>");

    expect(detectImageMimeFromBytes(jpeg)).toBe("image/jpeg");
    expect(detectImageMimeFromBytes(png)).toBe("image/png");
    expect(detectImageMimeFromBytes(webp)).toBe("image/webp");
    expect(detectImageMimeFromBytes(svgSpoof)).toBeNull();
    expect(detectImageMimeFromBytes(new Uint8Array([1, 2, 3]))).toBeNull();
  });

  it("blocks path traversal and unexpected extensions", () => {
    expect(isSafeStoragePath("quarantine/ceremony/abc-123.jpg", "quarantine/ceremony/")).toBe(
      true,
    );
    expect(isSafeStoragePath("quarantine/ceremony/../../secret.jpg", "quarantine/ceremony/")).toBe(
      false,
    );
    expect(isSafeStoragePath("quarantine/ceremony/shell.svg", "quarantine/ceremony/")).toBe(
      false,
    );
    expect(isSafeStoragePath("public/abc.webp", "quarantine/")).toBe(false);
  });
});

describe("backend Zod v4 validators", () => {
  const validUuid = "11111111-1111-4111-8111-111111111111";

  it("validates RSVP guest count semantics against status", () => {
    expect(
      rsvpSubmitSchema.safeParse({
        token: "AbCdEfGhIjKlMnOpQrStUvWx",
        eventId: validUuid,
        status: "declined",
        guestCount: 2,
      }).success,
    ).toBe(false);

    expect(
      rsvpSubmitSchema.safeParse({
        token: "AbCdEfGhIjKlMnOpQrStUvWx",
        eventId: validUuid,
        status: "attending",
        guestCount: 0,
      }).success,
    ).toBe(false);

    expect(
      rsvpSubmitSchema.safeParse({
        token: "AbCdEfGhIjKlMnOpQrStUvWx",
        eventId: validUuid,
        status: "attending",
        guestCount: 2,
        attendeeNames: ["Guest One", "Guest Two"],
      }).success,
    ).toBe(true);
  });

  it("passes honeypot field through for silent route-level drop, and rejects invalid phones, uploads, and QR paths", () => {
    const spamParsed = blessingSubmitSchema.safeParse({
      authorName: "Spam Bot",
      message: "Buy links here",
      website: "https://spam.example",
    });
    expect(spamParsed.success).toBe(true);
    expect(spamParsed.data?.website).toBe("https://spam.example");

    expect(
      householdCreateSchema.safeParse({
        displayLabel: "Test Family",
        salutation: "Dear Family",
        phoneE164: "9876543210",
        eventIds: [validUuid],
      }).success,
    ).toBe(false);

    expect(
      galleryUploadRequestSchema.safeParse({
        albumSlug: "ceremony",
        mimeType: "image/svg+xml",
        fileSizeBytes: 1024,
      }).success,
    ).toBe(false);

    expect(
      galleryUploadRequestSchema.safeParse({
        albumSlug: "ceremony",
        mimeType: "image/webp",
        fileSizeBytes: MAX_GUEST_UPLOAD_BYTES + 1,
      }).success,
    ).toBe(false);

    expect(
      qrRequestSchema.safeParse({
        path: "/invite/../../admin",
        format: "svg",
      }).success,
    ).toBe(false);

    expect(
      qrRequestSchema.safeParse({
        path: "/invite/AbCdEfGhIjKlMnOpQrStUvWx",
        format: "svg",
      }).success,
    ).toBe(true);

    expect(
      announcementSchema.safeParse({
        title: "Parking Update",
        body: "Please follow volunteer directions near the parish hall gate.",
        severity: "important",
        expiresAt: "2026-12-30T10:00:00+05:30",
      }).success,
    ).toBe(true);
  });
});
