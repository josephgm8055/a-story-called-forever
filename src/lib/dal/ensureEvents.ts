import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { InviteEventScope } from "@/types/domain";

export interface CanonicalEventRow {
  id: string;
  slug: string;
  event_type: string;
  title: string;
}

const CANONICAL_EVENTS = [
  {
    slug: "betrothal",
    title: "Betrothal (Manassammatham)",
    subtitle: "Mannar Parish Ceremony · 12:00 Noon (Lunch at Parish Hall)",
    event_type: "betrothal",
    starts_at: "2027-01-16T12:00:00+05:30",
    venue_name: "St. Mary's Mount Syro-Malabar Church · Mannar",
    venue_address: "QFG9+C4F, Mannar, Poozhikol, Kerala 686604",
    is_public: true,
    sort_order: 1,
  },
  {
    slug: "holy-matrimony",
    title: "Holy Matrimony (Syro-Malabar Qurbana)",
    subtitle: "Nambiyakulam Parish Ceremony · 11:00 AM",
    event_type: "holy_matrimony",
    starts_at: "2027-01-23T11:00:00+05:30",
    venue_name: "St. Thomas Mount Church · Nambiyakulam",
    venue_address: "Nambiyakulam, Kanakkary P.O., Kerala 686632",
    is_public: true,
    sort_order: 2,
  },
  {
    slug: "reception",
    title: "Wedding Reception",
    subtitle: "Parish Hall Celebration · 1:00 PM",
    event_type: "reception",
    starts_at: "2027-01-23T13:00:00+05:30",
    venue_name: "St. Thomas Mount Parish Hall · Nambiyakulam",
    venue_address: "PG5M+8G4, Nambiyakulam, Kanakkary, Kerala 686632",
    is_public: true,
    sort_order: 3,
  },
] as const;

/**
 * Ensures the three real ceremony rows (Betrothal, Holy Matrimony, Reception)
 * exist in `public.wedding_events`, so Engagement-only and Both-ceremony
 * invitations work immediately without manual SQL seeding.
 */
export async function ensureCanonicalWeddingEvents(): Promise<CanonicalEventRow[]> {
  const admin = createSupabaseAdminClient();
  const { data: existing, error: selectErr } = await admin
    .from("wedding_events")
    .select("id, slug, event_type, title");

  if (selectErr) {
    return [];
  }

  const existingBySlug = new Map((existing ?? []).map((row) => [row.slug, row]));
  const missing = CANONICAL_EVENTS.filter((ev) => !existingBySlug.has(ev.slug));

  if (missing.length > 0) {
    await admin.from("wedding_events").upsert(
      missing.map((m) => ({ ...m })),
      { onConflict: "slug", ignoreDuplicates: false },
    );
    const { data: reloaded } = await admin
      .from("wedding_events")
      .select("id, slug, event_type, title")
      .order("sort_order", { ascending: true });
    return reloaded ?? (existing ?? []);
  }

  return existing ?? [];
}

/**
 * Resolves the exact Supabase `wedding_events.id` list matching the selected
 * invitation ceremony scope (`engagement`, `wedding`, or `both`).
 */
export function selectEventIdsForScope(
  events: readonly CanonicalEventRow[],
  scope: InviteEventScope,
): string[] {
  const isEngagement = (e: CanonicalEventRow) =>
    e.event_type === "betrothal" ||
    e.slug.includes("betrothal") ||
    e.slug.includes("engagement");
  const isWedding = (e: CanonicalEventRow) =>
    e.event_type === "holy_matrimony" ||
    e.event_type === "reception" ||
    e.slug.includes("matrimony") ||
    e.slug.includes("reception") ||
    e.slug.includes("wedding");

  if (scope === "engagement") {
    return events.filter(isEngagement).map((e) => e.id);
  }
  if (scope === "wedding") {
    return events.filter(isWedding).map((e) => e.id);
  }
  return events.filter((e) => isEngagement(e) || isWedding(e)).map((e) => e.id);
}
