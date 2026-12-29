import { resolveRequestOrigin } from "@/lib/http/origin";
import { logAuditEvent, requireAdmin } from "@/lib/auth/require-admin";
import { listAdminHouseholds } from "@/lib/dal/admin";
import {
  ensureCanonicalWeddingEvents,
  selectEventIdsForScope,
} from "@/lib/dal/ensureEvents";
import {
  handleAdminError,
  jsonError,
  jsonValidationError,
  safeJsonResponse,
} from "@/lib/http/responses";
import {
  generateInvitationToken,
  getTokenHint,
  hashInvitationToken,
} from "@/lib/security/crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { householdCreateSchema } from "@/lib/validators/backend";

export async function GET() {
  try {
    await requireAdmin(["owner", "editor"]);
    const households = await listAdminHouseholds();
    return safeJsonResponse({ households });
  } catch (err) {
    return handleAdminError(err);
  }
}

export async function POST(request: Request) {
  let actor;
  try {
    actor = await requireAdmin(["owner", "editor"]);
  } catch (err) {
    return handleAdminError(err);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400, "INVALID_JSON");
  }

  const parsed = householdCreateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  try {
    const rawToken = generateInvitationToken();
    const tokenHash = hashInvitationToken(rawToken);
    const tokenHint = getTokenHint(rawToken);
    const admin = createSupabaseAdminClient();

    // Always ensure Betrothal + Holy Matrimony + Reception exist and map strictly by inviteScope.
    const canonicalEvents = await ensureCanonicalWeddingEvents();
    const scopedEventIds = selectEventIdsForScope(canonicalEvents, parsed.data.inviteScope);
    const assignedEventIds = scopedEventIds.length > 0 ? scopedEventIds : parsed.data.eventIds;

    if (assignedEventIds.length === 0) {
      return jsonError(
        "Unable to resolve ceremony events for the selected scope.",
        400,
        "EVENT_ASSIGN_FAILED",
      );
    }

    const { data: household, error: createErr } = await admin
      .from("households")
      .insert({
        display_label: parsed.data.displayLabel,
        salutation: parsed.data.salutation,
        side: parsed.data.side,
        language_pref: parsed.data.languagePref,
        max_seats: parsed.data.maxSeats,
        phone_e164: parsed.data.phoneE164 ?? null,
        email: parsed.data.email ?? null,
        notes: parsed.data.notes ?? null,
        token_hash: tokenHash,
        token_hint: tokenHint,
        is_active: parsed.data.isActive,
      })
      .select("id, display_label, token_hint, token_rotated_at")
      .single();

    if (createErr || !household) {
      return jsonError("Unable to create household record.", 500, "DB_ERROR");
    }

    const inviteRows = assignedEventIds.map((eventId) => ({
      household_id: household.id,
      event_id: eventId,
    }));
    const { error: inviteErr } = await admin
      .from("household_event_invites")
      .insert(inviteRows);

    if (inviteErr) {
      await admin.from("households").delete().eq("id", household.id);
      return jsonError(
        "Unable to assign selected wedding events to household.",
        400,
        "EVENT_ASSIGN_FAILED",
      );
    }

    await logAuditEvent({
      actor,
      action: "household.create",
      entityType: "household",
      entityId: household.id,
      metadata: {
        side: parsed.data.side,
        maxSeats: parsed.data.maxSeats,
        eventCount: assignedEventIds.length,
        inviteScope: parsed.data.inviteScope,
        tokenHint,
      },
    });

    const siteUrl = resolveRequestOrigin(request);
    // Pure opaque URL: neither guest name nor invited ceremony is exposed in the link.
    const invitePath = `/invite/${rawToken}`;
    return safeJsonResponse(
      {
        householdId: household.id,
        tokenHint,
        inviteScope: parsed.data.inviteScope,
        // Returned ONCE only — raw token is NEVER persisted in PostgreSQL.
        oneTimeToken: rawToken,
        invitePath,
        inviteUrl: `${siteUrl}${invitePath}`,
      },
      201,
    );
  } catch (err) {
    return handleAdminError(err);
  }
}
