import { z } from "zod";
import { logAuditEvent, requireAdmin } from "@/lib/auth/require-admin";
import {
  handleAdminError,
  jsonError,
  jsonValidationError,
  safeJsonResponse,
} from "@/lib/http/responses";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { moderationDecisionSchema } from "@/lib/validators/backend";

const uuidSchema = z.uuid();

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  let actor;
  try {
    actor = await requireAdmin(["owner", "editor", "moderator"]);
  } catch (err) {
    return handleAdminError(err);
  }

  const { id } = await params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return jsonError("Invalid blessing identifier.", 400, "INVALID_ID");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400, "INVALID_JSON");
  }

  const parsed = moderationDecisionSchema.safeParse(body);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  try {
    const admin = createSupabaseAdminClient();
    const updates: Record<string, unknown> = {
      status: parsed.data.status,
      moderated_by: actor.userId,
      moderated_at: new Date().toISOString(),
    };
    if (parsed.data.isPinned !== undefined) {
      updates.is_pinned = parsed.data.isPinned;
    }

    const { error } = await admin
      .from("blessings")
      .update(updates)
      .eq("id", parsedId.data);

    if (error) {
      return jsonError("Unable to moderate blessing.", 500, "DB_ERROR");
    }

    await logAuditEvent({
      actor,
      action: `blessing.${parsed.data.status}`,
      entityType: "blessing",
      entityId: parsedId.data,
      metadata: { isPinned: parsed.data.isPinned ?? null },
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
    return jsonError("Invalid blessing identifier.", 400, "INVALID_ID");
  }

  try {
    const admin = createSupabaseAdminClient();
    const { error } = await admin.from("blessings").delete().eq("id", parsedId.data);
    if (error) {
      return jsonError("Unable to delete blessing.", 500, "DB_ERROR");
    }

    await logAuditEvent({
      actor,
      action: "blessing.delete",
      entityType: "blessing",
      entityId: parsedId.data,
    });

    return safeJsonResponse({ ok: true });
  } catch (err) {
    return handleAdminError(err);
  }
}
