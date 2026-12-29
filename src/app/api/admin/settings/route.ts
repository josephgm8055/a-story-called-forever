import { logAuditEvent, requireAdmin } from "@/lib/auth/require-admin";
import { getPublicSiteSettings } from "@/lib/dal/public";
import {
  handleAdminError,
  jsonError,
  jsonValidationError,
  safeJsonResponse,
} from "@/lib/http/responses";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { siteSettingsUpdateSchema } from "@/lib/validators/backend";

export async function GET() {
  try {
    await requireAdmin(["owner", "editor", "moderator"]);
    const settings = await getPublicSiteSettings();
    return safeJsonResponse({ settings: settings.data });
  } catch (err) {
    return handleAdminError(err);
  }
}

export async function PATCH(request: Request) {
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

  const parsed = siteSettingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  try {
    const admin = createSupabaseAdminClient();
    const updates: Record<string, unknown> = {};
    if (parsed.data.weddingPhase !== undefined)
      updates.wedding_phase = parsed.data.weddingPhase;
    if (parsed.data.isRsvpOpen !== undefined)
      updates.is_rsvp_open = parsed.data.isRsvpOpen;
    if (parsed.data.rsvpDeadlineAt !== undefined)
      updates.rsvp_deadline_at = parsed.data.rsvpDeadlineAt ?? null;
    if (parsed.data.isGuestUploadEnabled !== undefined)
      updates.is_guest_upload_enabled = parsed.data.isGuestUploadEnabled;
    if (parsed.data.isBlessingWallOpen !== undefined)
      updates.is_blessing_wall_open = parsed.data.isBlessingWallOpen;

    const { error } = await admin.from("site_settings").update(updates).eq("id", 1);
    if (error) {
      return jsonError("Unable to update site settings.", 500, "DB_ERROR");
    }

    await logAuditEvent({
      actor,
      action: "site_settings.update",
      entityType: "site_settings",
      entityId: "1",
      metadata: { fields: Object.keys(parsed.data) },
    });

    return safeJsonResponse({ ok: true });
  } catch (err) {
    return handleAdminError(err);
  }
}
