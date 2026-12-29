import "server-only";
import { getPublicEnv, isSupabaseConfigured } from "@/config/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AnnouncementSeverity,
  PublicAnnouncement,
  PublicBlessing,
  PublicGalleryAlbum,
  PublicGalleryItem,
  PublicSiteSettings,
  PublicWeddingEvent,
  WeddingPhase,
} from "./types";

export interface DataResult<T> {
  configured: boolean;
  data: T;
  error?: string;
}

const DEFAULT_SETTINGS: PublicSiteSettings = {
  weddingPhase: "pre_wedding",
  isRsvpOpen: false,
  rsvpDeadlineAt: null,
  isGuestUploadEnabled: false,
  isBlessingWallOpen: false,
  primaryTimezone: "Asia/Kolkata",
};

export async function getPublicSiteSettings(): Promise<DataResult<PublicSiteSettings>> {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: DEFAULT_SETTINGS };
  }
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select(
        "wedding_phase, is_rsvp_open, rsvp_deadline_at, is_guest_upload_enabled, is_blessing_wall_open, primary_timezone",
      )
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) {
      return {
        configured: true,
        data: DEFAULT_SETTINGS,
        error: error?.message ?? undefined,
      };
    }

    return {
      configured: true,
      data: {
        weddingPhase: data.wedding_phase as WeddingPhase,
        isRsvpOpen: Boolean(data.is_rsvp_open),
        rsvpDeadlineAt: data.rsvp_deadline_at,
        isGuestUploadEnabled: Boolean(data.is_guest_upload_enabled),
        isBlessingWallOpen: Boolean(data.is_blessing_wall_open),
        primaryTimezone: data.primary_timezone ?? "Asia/Kolkata",
      },
    };
  } catch (err) {
    return {
      configured: true,
      data: DEFAULT_SETTINGS,
      error: err instanceof Error ? err.message : "Unable to load settings.",
    };
  }
}

export async function getPublicWeddingEvents(): Promise<DataResult<PublicWeddingEvent[]>> {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: [] };
  }
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("wedding_events")
      .select(
        "id, slug, title, subtitle, event_type, starts_at, ends_at, venue_name, venue_address, dress_code, sort_order",
      )
      .eq("is_public", true)
      .order("sort_order", { ascending: true });

    if (error) {
      return { configured: true, data: [], error: error.message };
    }

    return {
      configured: true,
      data: (data ?? []).map((row) => ({
        id: row.id,
        slug: row.slug,
        title: row.title,
        subtitle: row.subtitle,
        eventType: row.event_type,
        startsAt: row.starts_at,
        endsAt: row.ends_at,
        venueName: row.venue_name,
        venueAddress: row.venue_address,
        dressCode: row.dress_code,
        sortOrder: row.sort_order,
      })),
    };
  } catch (err) {
    return {
      configured: true,
      data: [],
      error: err instanceof Error ? err.message : "Unable to load events.",
    };
  }
}

export async function getApprovedBlessings(
  limit = 60,
): Promise<DataResult<PublicBlessing[]>> {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: [] };
  }
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("blessings")
      .select(
        "id, author_name, relationship_label, message, scripture_ref, is_pinned, amen_count, created_at",
      )
      .eq("status", "approved")
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(Math.min(Math.max(limit, 1), 100));

    if (error) {
      return { configured: true, data: [], error: error.message };
    }

    return {
      configured: true,
      data: (data ?? []).map((row) => ({
        id: row.id,
        authorName: row.author_name,
        relationshipLabel: row.relationship_label,
        message: row.message,
        scriptureRef: row.scripture_ref,
        isPinned: Boolean(row.is_pinned),
        amenCount: Number(row.amen_count ?? 0),
        createdAt: row.created_at,
      })),
    };
  } catch (err) {
    return {
      configured: true,
      data: [],
      error: err instanceof Error ? err.message : "Unable to load blessings.",
    };
  }
}

function buildPublicMediaUrl(bucket: string, storagePath: string): string {
  const baseUrl = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
  const safePath = storagePath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `${baseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${safePath}`;
}

export async function getPublicGallery(
  albumSlug?: string,
): Promise<DataResult<{ albums: PublicGalleryAlbum[]; items: PublicGalleryItem[] }>> {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: { albums: [], items: [] } };
  }
  try {
    const supabase = await createSupabaseServerClient();
    const { data: albumRows, error: albumErr } = await supabase
      .from("gallery_albums")
      .select("id, slug, title, description, sort_order")
      .eq("is_public", true)
      .order("sort_order", { ascending: true });

    if (albumErr) {
      return {
        configured: true,
        data: { albums: [], items: [] },
        error: albumErr.message,
      };
    }

    const albums: PublicGalleryAlbum[] = (albumRows ?? []).map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description,
      sortOrder: row.sort_order,
    }));

    const albumById = new Map(albums.map((a) => [a.id, a.slug]));
    const selectedAlbum = albumSlug ? albums.find((a) => a.slug === albumSlug) : undefined;

    let itemQuery = supabase
      .from("gallery_items")
      .select(
        "id, album_id, storage_bucket, storage_path, mime_type, caption, alt_text, uploader_name, source, created_at",
      )
      .eq("status", "approved")
      .eq("storage_bucket", "public-media")
      .order("created_at", { ascending: false })
      .limit(80);

    if (selectedAlbum) {
      itemQuery = itemQuery.eq("album_id", selectedAlbum.id);
    }

    const { data: itemRows, error: itemErr } = await itemQuery;
    if (itemErr) {
      return {
        configured: true,
        data: { albums, items: [] },
        error: itemErr.message,
      };
    }

    const items: PublicGalleryItem[] = (itemRows ?? []).map((row) => ({
      id: row.id,
      albumId: row.album_id,
      albumSlug: albumById.get(row.album_id) ?? null,
      imageUrl: buildPublicMediaUrl(row.storage_bucket, row.storage_path),
      mimeType: row.mime_type,
      caption: row.caption,
      altText: row.alt_text,
      uploaderName: row.uploader_name,
      source: row.source === "curated" ? "curated" : "guest_upload",
      createdAt: row.created_at,
    }));

    return { configured: true, data: { albums, items } };
  } catch (err) {
    return {
      configured: true,
      data: { albums: [], items: [] },
      error: err instanceof Error ? err.message : "Unable to load gallery.",
    };
  }
}

export async function getActiveAnnouncements(): Promise<DataResult<PublicAnnouncement[]>> {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: [] };
  }
  try {
    const supabase = await createSupabaseServerClient();
    const nowIso = new Date().toISOString();
    const { data, error } = await supabase
      .from("announcements")
      .select("id, event_id, title, body, severity, is_pinned, expires_at, created_at")
      .eq("is_active", true)
      .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) {
      return { configured: true, data: [], error: error.message };
    }

    return {
      configured: true,
      data: (data ?? []).map((row) => ({
        id: row.id,
        eventId: row.event_id,
        title: row.title,
        body: row.body,
        severity: row.severity as AnnouncementSeverity,
        isPinned: Boolean(row.is_pinned),
        expiresAt: row.expires_at,
        createdAt: row.created_at,
      })),
    };
  } catch (err) {
    return {
      configured: true,
      data: [],
      error: err instanceof Error ? err.message : "Unable to load announcements.",
    };
  }
}
