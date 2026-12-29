import sharp from "sharp";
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
    return jsonError("Invalid gallery item identifier.", 400, "INVALID_ID");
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
    const { data: item, error: fetchErr } = await admin
      .from("gallery_items")
      .select("id, storage_bucket, storage_path, caption, alt_text, status")
      .eq("id", parsedId.data)
      .maybeSingle();

    if (fetchErr || !item) {
      return jsonError("Gallery item not found.", 404, "NOT_FOUND");
    }

    let nextBucket = item.storage_bucket;
    let nextPath = item.storage_path;
    let nextMime: string | undefined;
    let nextSize: number | undefined;

    // On approval from quarantine, sanitize via sharp (strip EXIF/GPS, auto-orient,
    // resize max 2000px, re-encode WebP), publish to `public-media`, and delete raw upload.
    if (parsed.data.status === "approved" && item.storage_bucket === "guest-uploads") {
      const { data: rawBlob, error: downloadErr } = await admin.storage
        .from("guest-uploads")
        .download(item.storage_path);

      if (downloadErr || !rawBlob) {
        return jsonError(
          "Quarantined image could not be read for sanitization.",
          500,
          "DOWNLOAD_FAILED",
        );
      }

      const inputBuffer = Buffer.from(await rawBlob.arrayBuffer());
      const sanitizedBuffer = await sharp(inputBuffer, { limitInputPixels: 40_000_000 })
        .rotate() // respects orientation then drops metadata
        .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 84 })
        .toBuffer();

      const publicPath = `gallery/${item.id}.webp`;
      const { error: uploadErr } = await admin.storage
        .from("public-media")
        .upload(publicPath, sanitizedBuffer, {
          contentType: "image/webp",
          upsert: true,
        });

      if (uploadErr) {
        return jsonError(
          "Unable to promote sanitized photograph to public gallery.",
          500,
          "PROMOTE_FAILED",
        );
      }

      await admin.storage.from("guest-uploads").remove([item.storage_path]);
      nextBucket = "public-media";
      nextPath = publicPath;
      nextMime = "image/webp";
      nextSize = sanitizedBuffer.byteLength;
    }

    const updates: Record<string, unknown> = {
      status: parsed.data.status,
      storage_bucket: nextBucket,
      storage_path: nextPath,
      moderated_by: actor.userId,
      moderated_at: new Date().toISOString(),
    };
    if (nextMime) updates.mime_type = nextMime;
    if (nextSize) updates.file_size_bytes = nextSize;
    if (parsed.data.caption !== undefined) updates.caption = parsed.data.caption ?? null;
    if (parsed.data.altText !== undefined) updates.alt_text = parsed.data.altText;

    const { error: updateErr } = await admin
      .from("gallery_items")
      .update(updates)
      .eq("id", item.id);

    if (updateErr) {
      return jsonError("Unable to update gallery item.", 500, "DB_ERROR");
    }

    await logAuditEvent({
      actor,
      action: `gallery.${parsed.data.status}`,
      entityType: "gallery_item",
      entityId: item.id,
      metadata: {
        previousBucket: item.storage_bucket,
        nextBucket,
      },
    });

    return safeJsonResponse({ ok: true, storageBucket: nextBucket });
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
    return jsonError("Invalid gallery item identifier.", 400, "INVALID_ID");
  }

  try {
    const admin = createSupabaseAdminClient();
    const { data: item } = await admin
      .from("gallery_items")
      .select("id, storage_bucket, storage_path")
      .eq("id", parsedId.data)
      .maybeSingle();

    if (item) {
      await admin.storage.from(item.storage_bucket).remove([item.storage_path]);
    }

    const { error } = await admin
      .from("gallery_items")
      .delete()
      .eq("id", parsedId.data);

    if (error) {
      return jsonError("Unable to delete gallery item.", 500, "DB_ERROR");
    }

    await logAuditEvent({
      actor,
      action: "gallery.delete",
      entityType: "gallery_item",
      entityId: parsedId.data,
    });

    return safeJsonResponse({ ok: true });
  } catch (err) {
    return handleAdminError(err);
  }
}
