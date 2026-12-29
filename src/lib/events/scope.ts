import type { HouseholdSide } from "@/lib/dal/types";
import type { InviteEventScope } from "@/types/domain";

export type CeremonyTabKey = "engagement" | "wedding";

/**
 * Parses an untrusted query parameter (`?event=...` or `?scope=...`) into a
 * valid event scope. Omitted or unrecognized values default to `"both"`.
 */
export function parseEventScope(raw?: string | string[] | null): InviteEventScope {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const normalized = value?.trim().toLowerCase();
  if (normalized === "engagement" || normalized === "betrothal") return "engagement";
  if (normalized === "wedding" || normalized === "matrimony") return "wedding";
  return "both";
}

/**
 * Parses an untrusted `?side=...` query parameter into a valid inviting side.
 * Defaults to `"bride"` for the public landing page so the default view matches
 * the Pearl Chapel invitation layout as-is.
 */
export function parseInviteSide(
  raw?: string | string[] | null,
  fallback: HouseholdSide = "bride",
): HouseholdSide {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const normalized = value?.trim().toLowerCase();
  if (normalized === "groom") return "groom";
  if (normalized === "bride") return "bride";
  if (normalized === "mutual" || normalized === "both") return "mutual";
  return fallback;
}

/**
 * Extracts a safe custom guest name from `?to=...` or `?guest=...` query params.
 */
export function parseCustomGuestName(
  to?: string | string[] | null,
  guest?: string | string[] | null,
): string | null {
  const raw = Array.isArray(to) ? to[0] : to;
  const fallback = Array.isArray(guest) ? guest[0] : guest;
  const picked = (raw ?? fallback ?? "").trim().replace(/\s+/g, " ").slice(0, 72);
  return picked.length > 0 ? picked : null;
}

/**
 * Derives an invite's allowed scope from the events assigned to that household
 * in Supabase (`household_event_invites`).
 */
export function deriveInviteScopeFromEvents(
  events: readonly { eventType: string; slug: string }[],
): InviteEventScope {
  if (events.length === 0) return "both";
  const hasEngagement = events.some(
    (e) =>
      e.eventType === "betrothal" ||
      e.slug.includes("betrothal") ||
      e.slug.includes("engagement"),
  );
  const hasWedding = events.some(
    (e) =>
      e.eventType === "holy_matrimony" ||
      e.eventType === "reception" ||
      e.slug.includes("matrimony") ||
      e.slug.includes("wedding") ||
      e.slug.includes("reception"),
  );
  if (hasEngagement && !hasWedding) return "engagement";
  if (hasWedding && !hasEngagement) return "wedding";
  return "both";
}

/**
 * Resolves the effective scope displayed on `/invite/[code]`, ensuring a guest
 * assigned only to Engagement or only to Wedding cannot unlock the other event
 * via query string tampering.
 */
export function resolveEffectiveInviteScope(
  urlParam: string | string[] | null | undefined,
  invitedEvents: readonly { eventType: string; slug: string }[],
): InviteEventScope {
  const dbScope = deriveInviteScopeFromEvents(invitedEvents);
  if (dbScope !== "both") return dbScope;
  return parseEventScope(urlParam);
}

/**
 * Appends `?event=engagement` or `?event=wedding` to an invite path when scoped.
 * `"both"` stays clean without redundant query params.
 */
export function appendEventScopeQuery(path: string, scope: InviteEventScope): string {
  if (scope === "both") return path;
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}event=${scope}`;
}

export function getDefaultCeremonyTab(scope: InviteEventScope): CeremonyTabKey {
  if (scope === "engagement") return "engagement";
  if (scope === "wedding") return "wedding";
  return "wedding";
}
