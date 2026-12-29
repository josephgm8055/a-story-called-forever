import { isSupabaseAdminConfigured } from "@/config/env";
import {
  jsonError,
  jsonValidationError,
  mapRsvpRpcError,
  safeJsonResponse,
} from "@/lib/http/responses";
import { hashInvitationToken } from "@/lib/security/crypto";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { rsvpSubmitSchema } from "@/lib/validators/backend";

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return jsonError(
      "Supabase backend environment variables are not configured yet.",
      503,
      "BACKEND_UNCONFIGURED",
    );
  }

  const rate = await enforceRateLimit(request, "rsvp_submit", 15, 600);
  if (!rate.allowed) {
    return jsonError(
      "Too many RSVP requests. Please wait a few minutes and try again.",
      429,
      "RATE_LIMITED",
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400, "INVALID_JSON");
  }

  const parsed = rsvpSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  // Honeypot triggered: silently acknowledge without persisting spam
  if (parsed.data.website && parsed.data.website.length > 0) {
    return safeJsonResponse({ ok: true });
  }

  try {
    const tokenHash = hashInvitationToken(parsed.data.token);
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.rpc("submit_rsvp_atomic", {
      p_token_hash: tokenHash,
      p_event_id: parsed.data.eventId,
      p_status: parsed.data.status,
      p_guest_count: parsed.data.guestCount,
      p_attendee_names: parsed.data.attendeeNames,
      p_dietary_notes: parsed.data.dietaryNotes ?? null,
      p_travel_notes: parsed.data.travelNotes ?? null,
      p_needs_accommodation: parsed.data.needsAccommodation,
      p_message: parsed.data.message ?? null,
    });

    if (error) {
      return mapRsvpRpcError(error.message);
    }

    return safeJsonResponse({ ok: true, confirmation: data });
  } catch (err) {
    console.error("[rsvp-submit-error]", err);
    return jsonError("Unable to record your RSVP right now.", 500, "RSVP_ERROR");
  }
}
