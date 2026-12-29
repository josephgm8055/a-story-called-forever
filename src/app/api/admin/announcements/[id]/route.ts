import { z } from "zod";
import { logAuditEvent, requireAdmin } from "@/lib/auth/require-admin";
import {
  handleAdminError,
  jsonError,
  jsonValidationError,
  safeJsonResponse,
} from "@/lib/http/responses";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { announcementSchema } from "@/lib/validators/backend";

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
    return jsonError("Invalid announcement identifier.", 400, "INVALID_ID");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400, "INVALID_JSON");
  }

  const parsed = announcementSchema.partial().safeParse(body);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  try {
    const admin = createSupabaseAdminClient();
    const updates: Record<string, unknown> = {};
    if (parsed.data.eventId !== undefined) updates.event_id = parsed.data.eventId ?? null;
    if (parsed.data.title !== undefined) updates.title = parsed.data.title;
    if (parsed.data.body !== undefined) updates.body = parsed.data.body;
    if (parsed.data.severity !== undefined) updates.severity = parsed.data.severity;
    if (parsed.data.isPinned !== undefined) updates.is_pinned = parsed.data.isPinned;
    if (parsed.data.isActive !== undefined) updates.is_active = parsed.data.isActive;
    if (parsed.data.expiresAt !== undefined)
      updates.expires_at = parsed.data.expiresAt ?? null;

    const { error } = await admin
      .from("announcements")
      .update(updates)
      .eq("id", parsedId.data);

    if (error) {
      return jsonError("Unable to update announcement.", 500, "DB_ERROR");
    }

    await logAuditEvent({
      actor,
      action: "announcement.update",
      entityType: "announcement",
      entityId: parsedId.data,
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
    actor = await requireAdmin(["owner", "editor"]);
  } catch (err) {
    return handleAdminError(err);
  }

  const { id } = await params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return jsonError("Invalid announcement identifier.", 400, "INVALID_ID");
  }

  try {
    const admin = createSupabaseAdminClient();
    const { error } = await admin.from("announcements").delete().eq("id", parsedId.data);
    if (error) {
      return jsonError("Unable to delete announcement.", 500, "DB_ERROR");
    }

    await logAuditEvent({
      actor,
      action: "announcement.delete",
      entityType: "announcement",
      entityId: parsedId.data,
    });

    return safeJsonResponse({ ok: true });
  } catch (err) {
    return handleAdminError(err);
  }
}
