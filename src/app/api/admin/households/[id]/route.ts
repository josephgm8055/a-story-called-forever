import { z } from "zod";
import { logAuditEvent, requireAdmin } from "@/lib/auth/require-admin";
import {
  handleAdminError,
  jsonError,
  jsonValidationError,
  safeJsonResponse,
} from "@/lib/http/responses";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { householdUpdateSchema } from "@/lib/validators/backend";

const uuidSchema = z.uuid();

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  let actor;
  try {
    actor = await requireAdmin(["owner", "editor"]);
  } catch (err) {
    return handleAdminError(err);
  }

  const { id } = await params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return jsonError("Invalid household identifier.", 400, "INVALID_ID");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400, "INVALID_JSON");
  }

  const parsed = householdUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  try {
    const admin = createSupabaseAdminClient();
    const updates: Record<string, unknown> = {};
    if (parsed.data.displayLabel !== undefined)
      updates.display_label = parsed.data.displayLabel;
    if (parsed.data.salutation !== undefined) updates.salutation = parsed.data.salutation;
    if (parsed.data.side !== undefined) updates.side = parsed.data.side;
    if (parsed.data.languagePref !== undefined)
      updates.language_pref = parsed.data.languagePref;
    if (parsed.data.maxSeats !== undefined) updates.max_seats = parsed.data.maxSeats;
    if (parsed.data.phoneE164 !== undefined)
      updates.phone_e164 = parsed.data.phoneE164 ?? null;
    if (parsed.data.email !== undefined) updates.email = parsed.data.email ?? null;
    if (parsed.data.notes !== undefined) updates.notes = parsed.data.notes ?? null;
    if (parsed.data.isActive !== undefined) updates.is_active = parsed.data.isActive;

    if (Object.keys(updates).length > 0) {
      const { error } = await admin
        .from("households")
        .update(updates)
        .eq("id", parsedId.data);
      if (error) {
        return jsonError("Unable to update household.", 500, "DB_ERROR");
      }
    }

    let resolvedEventIds = parsed.data.eventIds;
    if (parsed.data.inviteScope) {
      const { ensureCanonicalWeddingEvents, selectEventIdsForScope } = await import(
        "@/lib/dal/ensureEvents"
      );
      const canonical = await ensureCanonicalWeddingEvents();
      const scoped = selectEventIdsForScope(canonical, parsed.data.inviteScope);
      if (scoped.length > 0) resolvedEventIds = scoped;
    }

    if (resolvedEventIds && resolvedEventIds.length > 0) {
      await admin
        .from("household_event_invites")
        .delete()
        .eq("household_id", parsedId.data);
      const { error: invErr } = await admin.from("household_event_invites").insert(
        resolvedEventIds.map((eventId) => ({
          household_id: parsedId.data,
          event_id: eventId,
        })),
      );
      if (invErr) {
        return jsonError("Unable to update assigned events.", 400, "EVENT_ASSIGN_FAILED");
      }
    }

    await logAuditEvent({
      actor,
      action: "household.update",
      entityType: "household",
      entityId: parsedId.data,
      metadata: { fields: Object.keys(parsed.data) },
    });

    return safeJsonResponse({ ok: true });
  } catch (err) {
    return handleAdminError(err);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  let actor;
  try {
    actor = await requireAdmin(["owner"]);
  } catch (err) {
    return handleAdminError(err);
  }

  const { id } = await params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return jsonError("Invalid household identifier.", 400, "INVALID_ID");
  }

  try {
    const admin = createSupabaseAdminClient();
    const { error } = await admin.from("households").delete().eq("id", parsedId.data);
    if (error) {
      return jsonError("Unable to delete household.", 500, "DB_ERROR");
    }

    await logAuditEvent({
      actor,
      action: "household.delete",
      entityType: "household",
      entityId: parsedId.data,
    });

    return safeJsonResponse({ ok: true });
  } catch (err) {
    return handleAdminError(err);
  }
}
