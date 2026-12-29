import { isSupabaseAdminConfigured } from "@/config/env";
import { resolveOptionalHouseholdId } from "@/lib/dal/invitations";
import { getPublicSiteSettings } from "@/lib/dal/public";
import { jsonError, jsonValidationError, safeJsonResponse } from "@/lib/http/responses";
import { hashClientIdentifier } from "@/lib/security/crypto";
import {
  detectImageMimeFromBytes,
  isSafeStoragePath,
  MAX_GUEST_UPLOAD_BYTES,
} from "@/lib/security/files";
import { enforceRateLimit, getRequestIp } from "@/lib/security/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { galleryCompleteSchema } from "@/lib/validators/backend";

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return jsonError(
      "Supabase backend environment variables are not configured yet.",
      503,
      "BACKEND_UNCONFIGURED",
    );
  }

  const rate = await enforceRateLimit(request, "gallery_complete", 10, 600);
  if (!rate.allowed) {
    return jsonError("Too many uploads submitted.", 429, "RATE_LIMITED");
  }

  const settings = await getPublicSiteSettings();
  if (!settings.data.isGuestUploadEnabled) {
    return jsonError("Guest photo uploads are currently closed.", 403, "UPLOADS_CLOSED");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400, "INVALID_JSON");
  }

  const parsed = galleryCompleteSchema.safeParse(body);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  if (!isSafeStoragePath(parsed.data.storagePath, `quarantine/${parsed.data.albumSlug}/`)) {
    return jsonError("Invalid upload path.", 400, "INVALID_PATH");
  }

  try {
    const admin = createSupabaseAdminClient();
    const { data: album } = await admin
      .from("gallery_albums")
      .select("id")
      .eq("slug", parsed.data.albumSlug)
      .eq("is_public", true)
      .maybeSingle();

    if (!album) {
      return jsonError("Gallery album not found.", 404, "ALBUM_NOT_FOUND");
    }

    const { data: fileBlob, error: downloadErr } = await admin.storage
      .from("guest-uploads")
      .download(parsed.data.storagePath);

    if (downloadErr || !fileBlob) {
      return jsonError("Uploaded file could not be verified.", 404, "FILE_NOT_FOUND");
    }

    if (fileBlob.size <= 0 || fileBlob.size > MAX_GUEST_UPLOAD_BYTES) {
      await admin.storage.from("guest-uploads").remove([parsed.data.storagePath]);
      return jsonError(
        "File size exceeds the 8 MB limit and was removed.",
        400,
        "FILE_TOO_LARGE",
      );
    }

    const buffer = new Uint8Array(await fileBlob.arrayBuffer());
    const detectedMime = detectImageMimeFromBytes(buffer);
    if (!detectedMime) {
      await admin.storage.from("guest-uploads").remove([parsed.data.storagePath]);
      return jsonError(
        "Only valid JPEG, PNG, or WebP photographs are accepted.",
        400,
        "INVALID_IMAGE_BYTES",
      );
    }

    const householdId = await resolveOptionalHouseholdId(parsed.data.inviteToken);
    const ipHash = hashClientIdentifier(getRequestIp(request), "gallery");

    const { data: inserted, error: insertErr } = await admin
      .from("gallery_items")
      .insert({
        album_id: album.id,
        household_id: householdId,
        storage_bucket: "guest-uploads",
        storage_path: parsed.data.storagePath,
        mime_type: detectedMime,
        file_size_bytes: fileBlob.size,
        caption: parsed.data.caption ?? null,
        alt_text:
          parsed.data.altText ??
          parsed.data.caption ??
          "Guest-shared wedding photograph",
        uploader_name: parsed.data.uploaderName ?? null,
        source: "guest_upload",
        status: "pending", // Quarantine until moderated and promoted
        ip_hash: ipHash,
      })
      .select("id, status, created_at")
      .single();

    if (insertErr) {
      return jsonError("Unable to register uploaded photograph.", 500, "DB_ERROR");
    }

    return safeJsonResponse(
      {
        ok: true,
        item: {
          id: inserted.id,
          status: inserted.status,
          mimeType: detectedMime,
          createdAt: inserted.created_at,
        },
      },
      201,
    );
  } catch (err) {
    console.error("[gallery-complete-error]", err);
    return jsonError("Unable to finalize upload.", 500, "UPLOAD_COMPLETE_ERROR");
  }
}
