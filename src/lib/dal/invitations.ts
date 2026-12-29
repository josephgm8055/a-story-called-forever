import "server-only";
import { isSupabaseAdminConfigured } from "@/config/env";
import { hashInvitationToken } from "@/lib/security/crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { invitationTokenSchema } from "@/lib/validators/backend";
import type {
  HouseholdSide,
  InvitationEventItem,
  RsvpStatus,
  VerifiedInvitation,
  WeddingPhase,
} from "./types";

export type InvitationLookupResult =
  | { status: "unconfigured" }
  | { status: "invalid" }
  | { status: "error"; message: string }
  | { status: "valid"; invitation: VerifiedInvitation };

interface RawInvitationEvent {
  event_id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  event_type: string;
  starts_at: string | null;
  ends_at: string | null;
  venue_name: string;
  venue_address: string | null;
  dress_code: string | null;
  max_seats: number;
  rsvp: {
    status: RsvpStatus;
    guest_count: number;
    attendee_names: string[];
    dietary_notes: string | null;
    travel_notes: string | null;
    needs_accommodation: boolean;
    message: string | null;
    updated_at: string;
  } | null;
}

interface RawInvitationPayload {
  display_label: string;
  salutation: string;
  side: HouseholdSide;
  language_pref: "en" | "ml";
  max_seats: number;
  is_rsvp_open: boolean;
  rsvp_deadline_at: string | null;
  wedding_phase: WeddingPhase;
  primary_timezone: string;
  events: RawInvitationEvent[];
}

/**
 * Validates a raw invitation token on the server by computing its HMAC-SHA256 hash
 * and querying the service_role-only `lookup_invitation_by_token_hash` RPC.
 * Never leaks phone, email, notes, token_hash, or token_hint to the caller.
 */
export async function getInvitationByRawToken(
  rawToken: string,
): Promise<InvitationLookupResult> {
  if (!isSupabaseAdminConfigured()) {
    return { status: "unconfigured" };
  }

  const parsed = invitationTokenSchema.safeParse(rawToken);
  if (!parsed.success) {
    return { status: "invalid" };
  }

  try {
    const tokenHash = hashInvitationToken(parsed.data);
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.rpc("lookup_invitation_by_token_hash", {
      p_token_hash: tokenHash,
    });

    if (error) {
      return { status: "error", message: "Unable to verify invitation right now." };
    }

    if (!data) {
      return { status: "invalid" };
    }

    const raw = data as RawInvitationPayload;
    const events: InvitationEventItem[] = (raw.events ?? []).map((ev) => ({
      eventId: ev.event_id,
      slug: ev.slug,
      title: ev.title,
      subtitle: ev.subtitle,
      eventType: ev.event_type,
      startsAt: ev.starts_at,
      endsAt: ev.ends_at,
      venueName: ev.venue_name,
      venueAddress: ev.venue_address,
      dressCode: ev.dress_code,
      maxSeats: Number(ev.max_seats ?? raw.max_seats),
      rsvp: ev.rsvp
        ? {
            status: ev.rsvp.status,
            guestCount: Number(ev.rsvp.guest_count ?? 0),
            attendeeNames: Array.isArray(ev.rsvp.attendee_names)
              ? ev.rsvp.attendee_names.filter((n): n is string => typeof n === "string")
              : [],
            dietaryNotes: ev.rsvp.dietary_notes,
            travelNotes: ev.rsvp.travel_notes,
            needsAccommodation: Boolean(ev.rsvp.needs_accommodation),
            message: ev.rsvp.message,
            updatedAt: ev.rsvp.updated_at,
          }
        : null,
    }));

    const isDeadlinePassed =
      raw.rsvp_deadline_at !== null &&
      new Date(raw.rsvp_deadline_at).getTime() < Date.now();

    return {
      status: "valid",
      invitation: {
        displayLabel: raw.display_label,
        salutation: raw.salutation,
        side: raw.side,
        languagePref: raw.language_pref,
        maxSeats: Number(raw.max_seats),
        isRsvpOpen: Boolean(raw.is_rsvp_open),
        rsvpDeadlineAt: raw.rsvp_deadline_at,
        isDeadlinePassed,
        weddingPhase: raw.wedding_phase,
        primaryTimezone: raw.primary_timezone ?? "Asia/Kolkata",
        events,
      },
    };
  } catch {
    return { status: "error", message: "Unable to verify invitation right now." };
  }
}

/**
 * Optionally resolves a household UUID from a raw token so blessings or guest uploads
 * can be attributed without rejecting unauthenticated public callers.
 */
export async function resolveOptionalHouseholdId(
  rawToken: string | undefined,
): Promise<string | null> {
  if (!rawToken || !isSupabaseAdminConfigured()) return null;
  const parsed = invitationTokenSchema.safeParse(rawToken);
  if (!parsed.success) return null;

  const tokenHash = hashInvitationToken(parsed.data);
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("households")
    .select("id")
    .eq("token_hash", tokenHash)
    .eq("is_active", true)
    .maybeSingle();

  return data?.id ?? null;
}
