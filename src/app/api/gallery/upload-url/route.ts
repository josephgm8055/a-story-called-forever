import { randomUUID } from "node:crypto";
import { isSupabaseAdminConfigured } from "@/config/env";
import { getPublicSiteSettings } from "@/lib/dal/public";
import { jsonError, jsonValidationError, safeJsonResponse } from "@/lib/http/responses";
import { getExtensionForMimeType } from "@/lib/security/files";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { galleryUploadRequestSchema } from "@/lib/validators/backend";

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return jsonError(
      "Supabase backend environment variables are not configured yet.",
      503,
      "BACKEND_UNCONFIGURED",
    );
  }

  const rate = await enforceRateLimit(request, "gallery_upload_url", 10, 600);
  if (!rate.allowed) {
    return jsonError(
      "Upload limit reached. Please wait a few minutes.",
      429,
      "RATE_LIMITED",
    );
  }

  const settings = await getPublicSiteSettings();
  if (!settings.data.isGuestUploadEnabled) {
    return jsonError(
      "Guest photo uploads are currently closed.",
      403,
      "UPLOADS_CLOSED",
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400, "INVALID_JSON");
  }

  const parsed = galleryUploadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  try {
    const admin = createSupabaseAdminClient();
    const { data: album, error: albumErr } = await admin
      .from("gallery_albums")
      .select("id, slug, is_public")
      .eq("slug", parsed.data.albumSlug)
      .eq("is_public", true)
      .maybeSingle();

    if (albumErr || !album) {
      return jsonError("Selected gallery album was not found.", 404, "ALBUM_NOT_FOUND");
    }

    const ext = getExtensionForMimeType(parsed.data.mimeType);
    const storagePath = `quarantine/${album.slug}/${randomUUID()}.${ext}`;

    const { data: signed, error: signErr } = await admin.storage
      .from("guest-uploads")
      .createSignedUploadUrl(storagePath);

    if (signErr || !signed) {
      return jsonError(
        "Unable to prepare a secure upload slot right now.",
        500,
        "UPLOAD_URL_ERROR",
      );
    }

    return safeJsonResponse({
      bucket: "guest-uploads",
      storagePath,
      token: signed.token,
      signedUrl: signed.signedUrl,
    });
  } catch (err) {
    console.error("[gallery-upload-url-error]", err);
    return jsonError("Unable to prepare upload URL.", 500, "UPLOAD_URL_ERROR");
  }
}
