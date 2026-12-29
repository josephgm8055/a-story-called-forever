import { logAuditEvent, requireAdmin } from "@/lib/auth/require-admin";
import { listAdminAnnouncements } from "@/lib/dal/admin";
import {
  handleAdminError,
  jsonError,
  jsonValidationError,
  safeJsonResponse,
} from "@/lib/http/responses";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { announcementSchema } from "@/lib/validators/backend";

export async function GET() {
  try {
    await requireAdmin(["owner", "editor", "moderator"]);
    const announcements = await listAdminAnnouncements();
    return safeJsonResponse({ announcements });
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

  const parsed = announcementSchema.safeParse(body);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  try {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("announcements")
      .insert({
        event_id: parsed.data.eventId ?? null,
        title: parsed.data.title,
        body: parsed.data.body,
        severity: parsed.data.severity,
        is_pinned: parsed.data.isPinned,
        is_active: parsed.data.isActive,
        expires_at: parsed.data.expiresAt ?? null,
        created_by: actor.userId,
      })
      .select("id")
      .single();

    if (error || !data) {
      return jsonError("Unable to create announcement.", 500, "DB_ERROR");
    }

    await logAuditEvent({
      actor,
      action: "announcement.create",
      entityType: "announcement",
      entityId: data.id,
      metadata: { severity: parsed.data.severity },
    });

    return safeJsonResponse({ ok: true, id: data.id }, 201);
  } catch (err) {
    return handleAdminError(err);
  }
}
