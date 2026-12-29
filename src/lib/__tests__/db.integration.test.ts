import { readFileSync } from "node:fs";
import path from "node:path";
import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  generateInvitationToken,
  getTokenHint,
  hashClientIdentifier,
  hashInvitationToken,
} from "@/lib/security/crypto";

const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;
const MIGRATIONS_DIR = path.resolve(process.cwd(), "supabase/migrations");

const OWNER_ID = "00000000-0000-4000-8000-000000000001";
const EDITOR_ID = "00000000-0000-4000-8000-000000000002";
const MODERATOR_ID = "00000000-0000-4000-8000-000000000003";
const RANDOM_AUTH_ID = "00000000-0000-4000-8000-000000000099";

/**
 * Test-only bootstrap mimicking Supabase Cloud's built-in roles, `auth`, and `storage`
 * schemas plus default table privileges so the verbatim production migrations under
 * `supabase/migrations/` are exercised honestly against real PostgreSQL 16.
 */
const SUPABASE_TEST_BOOTSTRAP_SQL = `
  drop schema if exists public cascade;
  drop schema if exists auth cascade;
  drop schema if exists storage cascade;
  create schema public;
  create schema auth;
  create schema storage;

  do $$
  begin
    if not exists (select 1 from pg_roles where rolname = 'anon') then
      create role anon nologin;
    end if;
    if not exists (select 1 from pg_roles where rolname = 'authenticated') then
      create role authenticated nologin;
    end if;
    if not exists (select 1 from pg_roles where rolname = 'service_role') then
      create role service_role nologin bypassrls;
    end if;
  end $$;

  create table auth.users (
    id uuid primary key,
    email text unique
  );

  create or replace function auth.uid()
  returns uuid
  language sql
  stable
  as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
  $$;

  create table storage.buckets (
    id text primary key,
    name text not null,
    public boolean not null default false,
    file_size_limit bigint,
    allowed_mime_types text[]
  );

  create table storage.objects (
    id uuid primary key default gen_random_uuid(),
    bucket_id text not null references storage.buckets(id) on delete cascade,
    name text not null,
    owner uuid
  );
  alter table storage.objects enable row level security;

  grant usage on schema public, auth, storage to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated, service_role;
  grant select, insert, update, delete on storage.objects to anon, authenticated, service_role;
  grant select on storage.buckets to anon, authenticated, service_role;

  -- Simulate Supabase default privileges so 0002_rls_and_rpcs.sql revokes are truly tested
  alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
`;

async function asRole<T>(
  client: Client,
  role: "anon" | "authenticated" | "service_role",
  sub: string | null,
  fn: () => Promise<T>,
): Promise<T> {
  await client.query("begin");
  try {
    await client.query(`set local role ${role}`);
    await client.query("select set_config('request.jwt.claim.sub', $1, true)", [
      sub ?? "",
    ]);
    const result = await fn();
    await client.query("commit");
    return result;
  } catch (err) {
    await client.query("rollback");
    throw err;
  }
}

describe.skipIf(!TEST_DATABASE_URL)(
  "real PostgreSQL 16 migrations, RLS, RBAC, token lookup & RSVP integrity",
  () => {
    let client: Client;
    let ceremonyId: string;
    let privateEventId: string;
    let albumId: string;
    let householdId: string;
    let rawToken: string;
    let tokenHash: string;
    let pendingBlessingId: string;
    let approvedBlessingId: string;
    let pendingGalleryId: string;
    let approvedGalleryId: string;

    beforeAll(async () => {
      client = new Client({ connectionString: TEST_DATABASE_URL });
      await client.connect();

      await client.query(SUPABASE_TEST_BOOTSTRAP_SQL);

      // Apply verbatim production migrations in order
      for (const file of [
        "0001_initial_schema.sql",
        "0002_rls_and_rpcs.sql",
        "0003_storage_buckets.sql",
      ]) {
        const sql = readFileSync(path.join(MIGRATIONS_DIR, file), "utf8");
        await client.query(sql);
      }

      // Seed test auth users & RBAC allowlist
      await client.query(
        `insert into auth.users (id, email) values
          ($1, 'owner@test.local'),
          ($2, 'editor@test.local'),
          ($3, 'mod@test.local'),
          ($4, 'other@test.local')`,
        [OWNER_ID, EDITOR_ID, MODERATOR_ID, RANDOM_AUTH_ID],
      );
      await client.query(
        `insert into public.admin_users (user_id, role, display_name) values
          ($1, 'owner', 'Test Owner'),
          ($2, 'editor', 'Test Editor'),
          ($3, 'moderator', 'Test Moderator')`,
        [OWNER_ID, EDITOR_ID, MODERATOR_ID],
      );

      // Seed settings, events, album
      await client.query(
        `insert into public.site_settings (id, is_rsvp_open, rsvp_deadline_at, is_guest_upload_enabled, is_blessing_wall_open)
         values (1, false, now() + interval '14 days', true, true)`,
      );

      const evRes = await client.query<{ id: string }>(
        `insert into public.wedding_events (slug, title, event_type, venue_name, is_public, sort_order)
         values ('holy-matrimony', 'Holy Matrimony', 'holy_matrimony', 'St. Thomas Mount Church', true, 1),
                ('family-dinner', 'Private Dinner', 'other', 'Parish Hall', false, 2)
         returning id`,
      );
      ceremonyId = evRes.rows[0]!.id;
      privateEventId = evRes.rows[1]!.id;

      const albumRes = await client.query<{ id: string }>(
        `insert into public.gallery_albums (slug, title, is_public) values ('ceremony', 'Ceremony', true) returning id`,
      );
      albumId = albumRes.rows[0]!.id;

      // Seed household with hashed token only (NO raw token stored!)
      rawToken = generateInvitationToken();
      tokenHash = hashInvitationToken(rawToken, "integration-pepper-123456");
      const hhRes = await client.query<{ id: string }>(
        `insert into public.households (
          display_label, salutation, side, max_seats, phone_e164, email, notes, token_hash, token_hint
        ) values (
          'Test Household Alpha', 'Dear Alpha Family', 'bride', 3, '+919876543210', 'alpha@test.local', 'VIP note', $1, $2
        ) returning id`,
        [tokenHash, getTokenHint(rawToken)],
      );
      householdId = hhRes.rows[0]!.id;

      await client.query(
        `insert into public.household_event_invites (household_id, event_id) values ($1, $2)`,
        [householdId, ceremonyId],
      );

      // Seed blessings & gallery items (pending vs approved)
      const ipHash = hashClientIdentifier("203.0.113.5", "blessing", "integration-salt-123");
      const bPending = await client.query<{ id: string }>(
        `insert into public.blessings (author_name, message, status, ip_hash)
         values ('Pending Guest', 'Awaiting review', 'pending', $1) returning id`,
        [ipHash],
      );
      pendingBlessingId = bPending.rows[0]!.id;

      const bApproved = await client.query<{ id: string }>(
        `insert into public.blessings (author_name, message, status, ip_hash)
         values ('Approved Guest', 'May God bless your union', 'approved', $1) returning id`,
        [ipHash],
      );
      approvedBlessingId = bApproved.rows[0]!.id;

      const gPending = await client.query<{ id: string }>(
        `insert into public.gallery_items (album_id, storage_bucket, storage_path, mime_type, file_size_bytes, alt_text, status, ip_hash)
         values ($1, 'guest-uploads', 'quarantine/ceremony/a.jpg', 'image/jpeg', 2048, 'Pending photo', 'pending', $2) returning id`,
        [albumId, ipHash],
      );
      pendingGalleryId = gPending.rows[0]!.id;

      const gApproved = await client.query<{ id: string }>(
        `insert into public.gallery_items (album_id, storage_bucket, storage_path, mime_type, file_size_bytes, alt_text, status, ip_hash)
         values ($1, 'public-media', 'gallery/b.webp', 'image/webp', 4096, 'Approved photo', 'approved', $2) returning id`,
        [albumId, ipHash],
      );
      approvedGalleryId = gApproved.rows[0]!.id;
    });

    afterAll(async () => {
      await client.end();
    });

    it("enables RLS on every table and stores no raw invitation token column", async () => {
      const rlsRes = await client.query<{ tablename: string; rowsecurity: boolean }>(
        `select c.relname as tablename, c.relrowsecurity as rowsecurity
         from pg_class c
         join pg_namespace n on n.oid = c.relnamespace
         where n.nspname = 'public' and c.relkind = 'r'`,
      );
      expect(rlsRes.rows.length).toBeGreaterThanOrEqual(13);
      for (const row of rlsRes.rows) {
        expect(row.rowsecurity, `${row.tablename} must have RLS enabled`).toBe(true);
      }

      const colsRes = await client.query<{ column_name: string }>(
        `select column_name from information_schema.columns where table_schema = 'public' and table_name = 'households'`,
      );
      const colNames = colsRes.rows.map((r) => r.column_name);
      expect(colNames).toContain("token_hash");
      expect(colNames).not.toContain("token");
      expect(colNames).not.toContain("raw_token");
      expect(colNames).not.toContain("invite_code");
    });

    it("configures storage buckets with strict quarantine privacy", async () => {
      const res = await client.query<{ id: string; public: boolean; file_size_limit: string }>(
        `select id, public, file_size_limit from storage.buckets order by id`,
      );
      const map = new Map(res.rows.map((r) => [r.id, r]));
      expect(map.get("guest-uploads")?.public).toBe(false);
      expect(Number(map.get("guest-uploads")?.file_size_limit)).toBe(8388608);
      expect(map.get("private-assets")?.public).toBe(false);
      expect(map.get("public-media")?.public).toBe(true);
    });

    it("denies anon access to private PII tables, ip_hash columns, unapproved rows, and server-only RPCs", async () => {
      for (const table of [
        "households",
        "household_event_invites",
        "rsvps",
        "admin_users",
        "audit_logs",
        "rate_limits",
        "blessing_reactions",
      ]) {
        await expect(
          asRole(client, "anon", null, () => client.query(`select * from public.${table}`)),
        ).rejects.toThrow();
      }

      // Column-level protection hides ip_hash even on public tables
      await expect(
        asRole(client, "anon", null, () => client.query(`select ip_hash from public.blessings`)),
      ).rejects.toThrow();
      await expect(
        asRole(client, "anon", null, () =>
          client.query(`select ip_hash from public.gallery_items`),
        ),
      ).rejects.toThrow();

      // Only approved blessings & public-media gallery items visible
      const anonBlessings = await asRole(client, "anon", null, () =>
        client.query<{ id: string }>(
          `select id, author_name, message from public.blessings`,
        ),
      );
      expect(anonBlessings.rows.map((r) => r.id)).toEqual([approvedBlessingId]);

      const anonGallery = await asRole(client, "anon", null, () =>
        client.query<{ id: string }>(`select id, alt_text from public.gallery_items`),
      );
      expect(anonGallery.rows.map((r) => r.id)).toEqual([approvedGalleryId]);

      // Server-only RPCs denied to anon & authenticated
      await expect(
        asRole(client, "anon", null, () =>
          client.query(`select public.lookup_invitation_by_token_hash($1)`, [tokenHash]),
        ),
      ).rejects.toThrow();
      await expect(
        asRole(client, "authenticated", RANDOM_AUTH_ID, () =>
          client.query(`select public.lookup_invitation_by_token_hash($1)`, [tokenHash]),
        ),
      ).rejects.toThrow();
      await expect(
        asRole(client, "anon", null, () =>
          client.query(`select public.check_rate_limit('k', 5, 60)`),
        ),
      ).rejects.toThrow();
    });

    it("enforces owner, editor, and moderator RBAC isolation plus immutable audit logs", async () => {
      // Random signed-in non-admin sees 0 households & cannot moderate
      const nonAdminHouseholds = await asRole(client, "authenticated", RANDOM_AUTH_ID, () =>
        client.query(`select id from public.households`),
      );
      expect(nonAdminHouseholds.rowCount).toBe(0);

      // Moderator cannot see household PII or audit_logs, and cannot read ip_hash
      const modHouseholds = await asRole(client, "authenticated", MODERATOR_ID, () =>
        client.query(`select id from public.households`),
      );
      expect(modHouseholds.rowCount).toBe(0);

      const modAudit = await asRole(client, "authenticated", MODERATOR_ID, () =>
        client.query(`select id from public.audit_logs`),
      );
      expect(modAudit.rowCount).toBe(0);

      await expect(
        asRole(client, "authenticated", MODERATOR_ID, () =>
          client.query(`select ip_hash from public.blessings`),
        ),
      ).rejects.toThrow();

      // Moderator CAN view & moderate pending blessing
      const modBlessings = await asRole(client, "authenticated", MODERATOR_ID, () =>
        client.query<{ id: string }>(
          `select id from public.blessings where id = $1`,
          [pendingBlessingId],
        ),
      );
      expect(modBlessings.rowCount).toBe(1);

      const modApprove = await asRole(client, "authenticated", MODERATOR_ID, () =>
        client.query(
          `update public.blessings set status = 'approved' where id = $1 returning status`,
          [pendingBlessingId],
        ),
      );
      expect(modApprove.rows[0]?.status).toBe("approved");

      // Moderator CANNOT spoof owner's actor_user_id in audit_logs
      await expect(
        asRole(client, "authenticated", MODERATOR_ID, () =>
          client.query(
            `insert into public.audit_logs (actor_user_id, actor_role, action, entity_type)
             values ($1, 'owner', 'spoof', 'household')`,
            [OWNER_ID],
          ),
        ),
      ).rejects.toThrow();

      // Editor CAN read households & insert valid audit log for self, CANNOT read audit_logs or delete households
      const editorHouseholds = await asRole(client, "authenticated", EDITOR_ID, () =>
        client.query(`select id from public.households`),
      );
      expect(editorHouseholds.rowCount).toBe(1);

      const editorAuditRead = await asRole(client, "authenticated", EDITOR_ID, () =>
        client.query(`select id from public.audit_logs`),
      );
      expect(editorAuditRead.rowCount).toBe(0);

      const editorDeleteHousehold = await asRole(client, "authenticated", EDITOR_ID, () =>
        client.query(`delete from public.households where id = $1 returning id`, [
          householdId,
        ]),
      );
      expect(editorDeleteHousehold.rowCount).toBe(0);

      await expect(
        asRole(client, "authenticated", EDITOR_ID, () =>
          client.query(
            `insert into public.admin_users (user_id, role, display_name) values ($1, 'owner', 'Escalate')`,
            [RANDOM_AUTH_ID],
          ),
        ),
      ).rejects.toThrow();

      // Owner CAN insert & read audit_logs, CANNOT UPDATE or DELETE them
      const ownerLog = await asRole(client, "authenticated", OWNER_ID, () =>
        client.query<{ id: string }>(
          `insert into public.audit_logs (actor_user_id, actor_role, action, entity_type)
           values ($1, 'owner', 'test.entry', 'system') returning id`,
          [OWNER_ID],
        ),
      );
      const logId = ownerLog.rows[0]!.id;

      const ownerAuditRead = await asRole(client, "authenticated", OWNER_ID, () =>
        client.query(`select id from public.audit_logs where id = $1`, [logId]),
      );
      expect(ownerAuditRead.rowCount).toBe(1);

      await expect(
        client.query(`update public.audit_logs set action = 'tampered' where id = $1`, [
          logId,
        ]),
      ).rejects.toThrow(/append-only/);
      await expect(
        client.query(`delete from public.audit_logs where id = $1`, [logId]),
      ).rejects.toThrow(/append-only/);

      // Ensure pending gallery item cannot be seen by anon while still in guest-uploads
      const anonCheck = await asRole(client, "anon", null, () =>
        client.query(`select id from public.gallery_items where id = $1`, [
          pendingGalleryId,
        ]),
      );
      expect(anonCheck.rowCount).toBe(0);
    });

    it("looks up invitations safely via token hash and omits private PII fields", async () => {
      const valid = await asRole(client, "service_role", null, () =>
        client.query<{ payload: Record<string, unknown> }>(
          `select public.lookup_invitation_by_token_hash($1) as payload`,
          [tokenHash],
        ),
      );
      const payload = valid.rows[0]?.payload;
      expect(payload).toBeTruthy();
      expect(payload?.salutation).toBe("Dear Alpha Family");
      expect(payload?.phone_e164).toBeUndefined();
      expect(payload?.email).toBeUndefined();
      expect(payload?.notes).toBeUndefined();
      expect(payload?.token_hash).toBeUndefined();
      expect(payload?.token_hint).toBeUndefined();

      const invalid = await asRole(client, "service_role", null, () =>
        client.query<{ payload: unknown }>(
          `select public.lookup_invitation_by_token_hash($1) as payload`,
          ["0".repeat(64)],
        ),
      );
      expect(invalid.rows[0]?.payload).toBeNull();
    });

    it("enforces atomic RSVP rules, seat caps, deadlines, idempotent updates, and token rotation", async () => {
      // Closed RSVP rejects
      await expect(
        asRole(client, "service_role", null, () =>
          client.query(
            `select public.submit_rsvp_atomic($1, $2, 'attending', 2)`,
            [tokenHash, ceremonyId],
          ),
        ),
      ).rejects.toThrow(/RSVP_CLOSED/);

      // Open RSVP but past deadline rejects
      await client.query(
        `update public.site_settings set is_rsvp_open = true, rsvp_deadline_at = now() - interval '1 hour' where id = 1`,
      );
      await expect(
        asRole(client, "service_role", null, () =>
          client.query(
            `select public.submit_rsvp_atomic($1, $2, 'attending', 2)`,
            [tokenHash, ceremonyId],
          ),
        ),
      ).rejects.toThrow(/RSVP_DEADLINE_PASSED/);

      // Future deadline enables validation
      await client.query(
        `update public.site_settings set rsvp_deadline_at = now() + interval '14 days' where id = 1`,
      );

      // Uninvited event denied
      await expect(
        asRole(client, "service_role", null, () =>
          client.query(
            `select public.submit_rsvp_atomic($1, $2, 'attending', 1)`,
            [tokenHash, privateEventId],
          ),
        ),
      ).rejects.toThrow(/EVENT_NOT_INVITED/);

      // Seat limit exceeded denied (max_seats = 3)
      await expect(
        asRole(client, "service_role", null, () =>
          client.query(
            `select public.submit_rsvp_atomic($1, $2, 'attending', 4)`,
            [tokenHash, ceremonyId],
          ),
        ),
      ).rejects.toThrow(/SEAT_LIMIT_EXCEEDED/);

      // Declined with guest_count > 0 denied
      await expect(
        asRole(client, "service_role", null, () =>
          client.query(
            `select public.submit_rsvp_atomic($1, $2, 'declined', 1)`,
            [tokenHash, ceremonyId],
          ),
        ),
      ).rejects.toThrow(/INVALID_GUEST_COUNT/);

      // Valid insert + idempotent update
      const first = await asRole(client, "service_role", null, () =>
        client.query<{ res: { status: string; guest_count: number } }>(
          `select public.submit_rsvp_atomic($1, $2, 'attending', 3, '["A","B","C"]'::jsonb) as res`,
          [tokenHash, ceremonyId],
        ),
      );
      expect(first.rows[0]?.res.guest_count).toBe(3);

      const updated = await asRole(client, "service_role", null, () =>
        client.query<{ res: { status: string; guest_count: number } }>(
          `select public.submit_rsvp_atomic($1, $2, 'attending', 2, '["A","B"]'::jsonb) as res`,
          [tokenHash, ceremonyId],
        ),
      );
      expect(updated.rows[0]?.res.guest_count).toBe(2);

      const countRes = await client.query<{ cnt: string }>(
        `select count(*) as cnt from public.rsvps where household_id = $1`,
        [householdId],
      );
      expect(countRes.rows[0]?.cnt).toBe("1");

      // Rotate token: old hash immediately stops working
      const rotatedToken = generateInvitationToken();
      const rotatedHash = hashInvitationToken(rotatedToken, "integration-pepper-123456");
      await client.query(
        `update public.households set token_hash = $1, token_hint = $2 where id = $3`,
        [rotatedHash, getTokenHint(rotatedToken), householdId],
      );

      const oldLookup = await asRole(client, "service_role", null, () =>
        client.query<{ payload: unknown }>(
          `select public.lookup_invitation_by_token_hash($1) as payload`,
          [tokenHash],
        ),
      );
      expect(oldLookup.rows[0]?.payload).toBeNull();

      const newLookup = await asRole(client, "service_role", null, () =>
        client.query<{ payload: Record<string, unknown> }>(
          `select public.lookup_invitation_by_token_hash($1) as payload`,
          [rotatedHash],
        ),
      );
      expect(newLookup.rows[0]?.payload?.salutation).toBe("Dear Alpha Family");
    });

    it("deduplicates Amen reactions and enforces persistent sliding-window rate limits", async () => {
      const reactorHash = hashClientIdentifier("visitor-1", "amen", "integration-salt-123");

      const r1 = await asRole(client, "service_role", null, () =>
        client.query<{ res: { reacted: boolean; amen_count: number } }>(
          `select public.toggle_blessing_reaction($1, $2) as res`,
          [approvedBlessingId, reactorHash],
        ),
      );
      expect(r1.rows[0]?.res).toEqual({
        blessing_id: approvedBlessingId,
        reacted: true,
        amen_count: 1,
      });

      // Toggle off cleanly
      const r2 = await asRole(client, "service_role", null, () =>
        client.query<{ res: { reacted: boolean; amen_count: number } }>(
          `select public.toggle_blessing_reaction($1, $2) as res`,
          [approvedBlessingId, reactorHash],
        ),
      );
      expect(r2.rows[0]?.res).toEqual({
        blessing_id: approvedBlessingId,
        reacted: false,
        amen_count: 0,
      });

      // Rate limit allows 2 and denies 3rd
      const allow1 = await asRole(client, "service_role", null, () =>
        client.query<{ ok: boolean }>(`select public.check_rate_limit('test-rl', 2, 60) as ok`),
      );
      const allow2 = await asRole(client, "service_role", null, () =>
        client.query<{ ok: boolean }>(`select public.check_rate_limit('test-rl', 2, 60) as ok`),
      );
      const deny3 = await asRole(client, "service_role", null, () =>
        client.query<{ ok: boolean }>(`select public.check_rate_limit('test-rl', 2, 60) as ok`),
      );
      expect(allow1.rows[0]?.ok).toBe(true);
      expect(allow2.rows[0]?.ok).toBe(true);
      expect(deny3.rows[0]?.ok).toBe(false);
    });

    it("hides inactive and expired announcements from anon", async () => {
      await client.query(
        `insert into public.announcements (title, body, is_active, expires_at) values
          ('Live Notice', 'Still visible', true, now() + interval '2 hours'),
          ('Expired Notice', 'Should be hidden', true, now() - interval '2 hours'),
          ('Inactive Notice', 'Should be hidden', false, null)`,
      );

      const res = await asRole(client, "anon", null, () =>
        client.query<{ title: string }>(`select title from public.announcements`),
      );
      expect(res.rows.map((r) => r.title)).toEqual(["Live Notice"]);
    });
  },
);
