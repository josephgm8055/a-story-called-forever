import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { AdminRole } from "@/lib/auth/require-admin";
import type {
  AnnouncementSeverity,
  HouseholdSide,
  ModerationStatus,
  RsvpStatus,
} from "./types";

export interface AdminOverviewStats {
  householdsTotal: number;
  householdsActive: number;
  attendingHeadcount: number;
  tentativeHeadcount: number;
  declinedResponses: number;
  pendingBlessings: number;
  pendingGalleryItems: number;
  activeAnnouncements: number;
}

export interface AdminHouseholdRow {
  id: string;
  displayLabel: string;
  salutation: string;
  side: HouseholdSide;
  languagePref: "en" | "ml";
  maxSeats: number;
  phoneE164: string | null;
  email: string | null;
  notes: string | null;
  tokenHint: string;
  tokenRotatedAt: string;
  isActive: boolean;
  eventIds: string[];
  createdAt: string;
}

export interface AdminRsvpRow {
  id: string;
  householdId: string;
  householdLabel: string;
  eventId: string;
  eventTitle: string;
  status: RsvpStatus;
  guestCount: number;
  attendeeNames: string[];
  dietaryNotes: string | null;
  travelNotes: string | null;
  needsAccommodation: boolean;
  message: string | null;
  updatedAt: string;
}

export interface AdminBlessingRow {
  id: string;
  authorName: string;
  relationshipLabel: string | null;
  message: string;
  scriptureRef: string | null;
  status: ModerationStatus;
  isPinned: boolean;
  amenCount: number;
  createdAt: string;
}

export interface AdminGalleryRow {
  id: string;
  albumId: string;
  albumTitle: string;
  storageBucket: string;
  storagePath: string;
  previewUrl: string | null;
  mimeType: string;
  fileSizeBytes: number;
  caption: string | null;
  altText: string;
  uploaderName: string | null;
  status: ModerationStatus;
  createdAt: string;
}

export interface AdminAnnouncementRow {
  id: string;
  eventId: string | null;
  title: string;
  body: string;
  severity: AnnouncementSeverity;
  isPinned: boolean;
  isActive: boolean;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAuditRow {
  id: string;
  actorUserId: string | null;
  actorRole: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export async function getAdminOverviewStats(role: AdminRole): Promise<AdminOverviewStats> {
  const admin = createSupabaseAdminClient();
  const canSeeGuests = role === "owner" || role === "editor";

  const [
    pendingBlessingsRes,
    pendingGalleryRes,
    activeAnnouncementsRes,
    householdsRes,
    rsvpsRes,
  ] = await Promise.all([
    admin
      .from("blessings")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    admin
      .from("gallery_items")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    admin
      .from("announcements")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    canSeeGuests
      ? admin.from("households").select("id, is_active")
      : Promise.resolve({ data: [] as Array<{ id: string; is_active: boolean }> }),
    canSeeGuests
      ? admin.from("rsvps").select("status, guest_count")
      : Promise.resolve({ data: [] as Array<{ status: string; guest_count: number }> }),
  ]);

  const households = householdsRes.data ?? [];
  const rsvps = rsvpsRes.data ?? [];

  let attendingHeadcount = 0;
  let tentativeHeadcount = 0;
  let declinedResponses = 0;
  for (const row of rsvps) {
    if (row.status === "attending") attendingHeadcount += Number(row.guest_count ?? 0);
    if (row.status === "tentative") tentativeHeadcount += Number(row.guest_count ?? 0);
    if (row.status === "declined") declinedResponses += 1;
  }

  return {
    householdsTotal: households.length,
    householdsActive: households.filter((h) => h.is_active).length,
    attendingHeadcount,
    tentativeHeadcount,
    declinedResponses,
    pendingBlessings: pendingBlessingsRes.count ?? 0,
    pendingGalleryItems: pendingGalleryRes.count ?? 0,
    activeAnnouncements: activeAnnouncementsRes.count ?? 0,
  };
}

export async function listAdminHouseholds(): Promise<AdminHouseholdRow[]> {
  const admin = createSupabaseAdminClient();
  const [{ data: rows, error }, { data: invites }] = await Promise.all([
    admin
      .from("households")
      .select(
        "id, display_label, salutation, side, language_pref, max_seats, phone_e164, email, notes, token_hint, token_rotated_at, is_active, created_at",
      )
      .order("created_at", { ascending: false }),
    admin.from("household_event_invites").select("household_id, event_id"),
  ]);

  if (error) throw new Error(error.message);

  const eventMap = new Map<string, string[]>();
  for (const inv of invites ?? []) {
    const existing = eventMap.get(inv.household_id) ?? [];
    existing.push(inv.event_id);
    eventMap.set(inv.household_id, existing);
  }

  return (rows ?? []).map((row) => ({
    id: row.id,
    displayLabel: row.display_label,
    salutation: row.salutation,
    side: row.side as HouseholdSide,
    languagePref: row.language_pref === "ml" ? "ml" : "en",
    maxSeats: Number(row.max_seats),
    phoneE164: row.phone_e164,
    email: row.email,
    notes: row.notes,
    tokenHint: row.token_hint,
    tokenRotatedAt: row.token_rotated_at,
    isActive: Boolean(row.is_active),
    eventIds: eventMap.get(row.id) ?? [],
    createdAt: row.created_at,
  }));
}

export async function listAdminRsvps(): Promise<AdminRsvpRow[]> {
  const admin = createSupabaseAdminClient();
  const [{ data: rsvpRows, error }, { data: households }, { data: events }] =
    await Promise.all([
      admin
        .from("rsvps")
        .select(
          "id, household_id, event_id, status, guest_count, attendee_names, dietary_notes, travel_notes, needs_accommodation, message, updated_at",
        )
        .order("updated_at", { ascending: false }),
      admin.from("households").select("id, display_label"),
      admin.from("wedding_events").select("id, title"),
    ]);

  if (error) throw new Error(error.message);

  const householdMap = new Map((households ?? []).map((h) => [h.id, h.display_label]));
  const eventMap = new Map((events ?? []).map((e) => [e.id, e.title]));

  return (rsvpRows ?? []).map((row) => ({
    id: row.id,
    householdId: row.household_id,
    householdLabel: householdMap.get(row.household_id) ?? "Household",
    eventId: row.event_id,
    eventTitle: eventMap.get(row.event_id) ?? "Wedding Event",
    status: row.status as RsvpStatus,
    guestCount: Number(row.guest_count ?? 0),
    attendeeNames: Array.isArray(row.attendee_names)
      ? row.attendee_names.filter((n): n is string => typeof n === "string")
      : [],
    dietaryNotes: row.dietary_notes,
    travelNotes: row.travel_notes,
    needsAccommodation: Boolean(row.needs_accommodation),
    message: row.message,
    updatedAt: row.updated_at,
  }));
}

export async function listAdminBlessings(): Promise<AdminBlessingRow[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("blessings")
    .select(
      "id, author_name, relationship_label, message, scripture_ref, status, is_pinned, amen_count, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(150);

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    id: row.id,
    authorName: row.author_name,
    relationshipLabel: row.relationship_label,
    message: row.message,
    scriptureRef: row.scripture_ref,
    status: row.status as ModerationStatus,
    isPinned: Boolean(row.is_pinned),
    amenCount: Number(row.amen_count ?? 0),
    createdAt: row.created_at,
  }));
}

export async function listAdminGalleryItems(): Promise<AdminGalleryRow[]> {
  const admin = createSupabaseAdminClient();
  const [{ data: items, error }, { data: albums }] = await Promise.all([
    admin
      .from("gallery_items")
      .select(
        "id, album_id, storage_bucket, storage_path, mime_type, file_size_bytes, caption, alt_text, uploader_name, status, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(120),
    admin.from("gallery_albums").select("id, title"),
  ]);

  if (error) throw new Error(error.message);
  const albumMap = new Map((albums ?? []).map((a) => [a.id, a.title]));

  const rows: AdminGalleryRow[] = [];
  for (const item of items ?? []) {
    let previewUrl: string | null = null;
    if (item.storage_bucket === "public-media") {
      const { data } = admin.storage
        .from("public-media")
        .getPublicUrl(item.storage_path);
      previewUrl = data.publicUrl;
    } else {
      const { data } = await admin.storage
        .from("guest-uploads")
        .createSignedUrl(item.storage_path, 300);
      previewUrl = data?.signedUrl ?? null;
    }

    rows.push({
      id: item.id,
      albumId: item.album_id,
      albumTitle: albumMap.get(item.album_id) ?? "Album",
      storageBucket: item.storage_bucket,
      storagePath: item.storage_path,
      previewUrl,
      mimeType: item.mime_type,
      fileSizeBytes: Number(item.file_size_bytes),
      caption: item.caption,
      altText: item.alt_text,
      uploaderName: item.uploader_name,
      status: item.status as ModerationStatus,
      createdAt: item.created_at,
    });
  }

  return rows;
}

export async function listAdminAnnouncements(): Promise<AdminAnnouncementRow[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("announcements")
    .select(
      "id, event_id, title, body, severity, is_pinned, is_active, expires_at, created_at, updated_at",
    )
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    id: row.id,
    eventId: row.event_id,
    title: row.title,
    body: row.body,
    severity: row.severity as AnnouncementSeverity,
    isPinned: Boolean(row.is_pinned),
    isActive: Boolean(row.is_active),
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export async function listAdminAuditLogs(limit = 100): Promise<AdminAuditRow[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("audit_logs")
    .select("id, actor_user_id, actor_role, action, entity_type, entity_id, metadata, created_at")
    .order("created_at", { ascending: false })
    .limit(Math.min(Math.max(limit, 1), 200));

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    id: row.id,
    actorUserId: row.actor_user_id,
    actorRole: row.actor_role,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    metadata: (row.metadata as Record<string, unknown>) ?? {},
    createdAt: row.created_at,
  }));
}
