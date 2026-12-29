import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { getServerEnv } from "@/config/env";

const PLACEHOLDER_PREFIX = "PLACEHOLDER_";

function hasConfiguredSecret(value: string | undefined): value is string {
  return (
    typeof value === "string" &&
    value.trim().length >= 16 &&
    !value.startsWith(PLACEHOLDER_PREFIX)
  );
}

/**
 * Sanitizes a guest/household name into a clean URL slug prefix (max 24 chars).
 */
export function sanitizeInviteSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24)
    .replace(/-+$/g, "");
}

/**
 * Generates a high-entropy URL-safe invitation token (144 bits of entropy by default).
 * When an optional `customSlug` is supplied, prefixes the token with the sanitized
 * guest slug plus 128 bits of random entropy (`slug-<22 chars>`) so links remain
 * readable yet unguessable. Only the HMAC-SHA256 hash is persisted in PostgreSQL.
 */
export function generateInvitationToken(customSlug?: string): string {
  const cleanSlug = customSlug ? sanitizeInviteSlug(customSlug) : "";
  if (cleanSlug.length >= 2) {
    return `${cleanSlug}-${randomBytes(16).toString("base64url")}`;
  }
  return randomBytes(18).toString("base64url");
}

/**
 * Short non-reversible display hint so admins can identify rotated invitations
 * without exposing the raw invitation token.
 */
export function getTokenHint(rawToken: string): string {
  const clean = rawToken.trim();
  if (clean.length < 4) return "****";
  return `${clean.slice(0, 4)}…`;
}

function getInviteTokenPepper(): string {
  const env = getServerEnv();
  if (hasConfiguredSecret(env.INVITE_TOKEN_PEPPER)) {
    return env.INVITE_TOKEN_PEPPER;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "INVITE_TOKEN_PEPPER must be configured (at least 16 characters) in production.",
    );
  }
  // Ephemeral warning-free local dev/test fallback — never used in production builds.
  return "dev-only-insecure-invite-pepper";
}

/**
 * Computes the 64-char lowercase hex HMAC-SHA256 digest stored in `households.token_hash`.
 */
export function hashInvitationToken(rawToken: string, overridePepper?: string): string {
  const pepper = overridePepper ?? getInviteTokenPepper();
  return createHmac("sha256", pepper).update(rawToken.trim(), "utf8").digest("hex");
}

function getIpHashSalt(): string {
  const env = getServerEnv();
  if (hasConfiguredSecret(env.IP_HASH_SALT)) {
    return env.IP_HASH_SALT;
  }
  if (hasConfiguredSecret(env.INVITE_TOKEN_PEPPER)) {
    return env.INVITE_TOKEN_PEPPER;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "IP_HASH_SALT (or INVITE_TOKEN_PEPPER) must be configured in production.",
    );
  }
  return "dev-only-insecure-ip-salt";
}

/**
 * Computes a salted HMAC-SHA256 hash of a client IP or reactor fingerprint so raw IP
 * addresses are never stored in PostgreSQL.
 */
export function hashClientIdentifier(identifier: string, scope = "ip", overrideSalt?: string): string {
  const salt = overrideSalt ?? getIpHashSalt();
  return createHmac("sha256", salt)
    .update(`${scope}:${identifier.trim().toLowerCase()}`, "utf8")
    .digest("hex");
}

/**
 * SHA-256 hex helper for non-secret checksums/fingerprints.
 */
export function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

/**
 * Constant-time string equality check.
 */
export function safeTimingEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/**
 * Formula-injection-safe CSV cell escaping (RFC 4180 + OWASP CSV neutralization).
 * Neutralizes leading =, +, -, @, tab, and CR characters before quoting.
 */
export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
