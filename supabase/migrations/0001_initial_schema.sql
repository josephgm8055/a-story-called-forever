-- 0001_initial_schema.sql
-- Production PostgreSQL schema for "A Story Called Forever"
-- Security posture:
--   - Raw invitation tokens are NEVER stored in the database; only SHA-256 HMAC `token_hash` + 4-char `token_hint`.
--   - Raw guest IP addresses are NEVER stored; only salted HMAC `ip_hash` / `reactor_hash`.
--   - All constraints, enums/CHECKs, foreign keys, and indexes are enforced at the database level.

create extension if not exists pgcrypto;

-- Shared updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Singleton wedding site settings
create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  wedding_phase text not null default 'pre_wedding'
    check (wedding_phase in ('pre_wedding', 'wedding_day', 'post_wedding', 'time_capsule')),
  is_rsvp_open boolean not null default false,
  rsvp_deadline_at timestamptz,
  is_guest_upload_enabled boolean not null default false,
  is_blessing_wall_open boolean not null default true,
  primary_timezone text not null default 'Asia/Kolkata',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- 2. Explicit role-based administrator allowlist
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'editor', 'moderator')),
  display_name text not null check (char_length(display_name) between 1 and 80),
  created_at timestamptz not null default now()
);

-- 3. Wedding events (ceremonies / reception)
create table if not exists public.wedding_events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null check (char_length(title) between 1 and 120),
  subtitle text check (subtitle is null or char_length(subtitle) <= 160),
  event_type text not null check (event_type in ('betrothal', 'madhuramveppu', 'holy_matrimony', 'reception', 'other')),
  starts_at timestamptz,
  ends_at timestamptz,
  venue_name text not null check (char_length(venue_name) between 1 and 180),
  venue_address text,
  dress_code text,
  is_public boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint wedding_events_time_order check (ends_at is null or starts_at is null or ends_at >= starts_at)
);

drop trigger if exists trg_wedding_events_updated_at on public.wedding_events;
create trigger trg_wedding_events_updated_at
  before update on public.wedding_events
  for each row execute function public.set_updated_at();

-- 4. Guest & family household records
-- NOTE: No raw invitation token is stored here — ONLY `token_hash` (64-char hex HMAC-SHA256)
-- and a masked `token_hint` (e.g. "aB3k…") for admin identification.
create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  display_label text not null check (char_length(display_label) between 1 and 120),
  salutation text not null check (char_length(salutation) between 1 and 120),
  side text not null default 'mutual' check (side in ('bride', 'groom', 'mutual')),
  language_pref text not null default 'en' check (language_pref in ('en', 'ml')),
  max_seats integer not null default 2 check (max_seats between 1 and 25),
  phone_e164 text check (phone_e164 is null or phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  email text check (email is null or char_length(email) <= 254),
  notes text check (notes is null or char_length(notes) <= 1000),
  token_hash text not null unique check (token_hash ~ '^[a-f0-9]{64}$'),
  token_hint text not null check (char_length(token_hint) between 4 and 12),
  token_rotated_at timestamptz not null default now(),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_households_token_hash_active
  on public.households (token_hash)
  where is_active = true;

drop trigger if exists trg_households_updated_at on public.households;
create trigger trg_households_updated_at
  before update on public.households
  for each row execute function public.set_updated_at();

-- 5. Per-event invitation entitlements for each household
create table if not exists public.household_event_invites (
  household_id uuid not null references public.households(id) on delete cascade,
  event_id uuid not null references public.wedding_events(id) on delete cascade,
  max_seats_override integer check (max_seats_override is null or max_seats_override between 1 and 25),
  primary key (household_id, event_id)
);

-- 6. RSVP responses (one verified row per household & event)
create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  event_id uuid not null references public.wedding_events(id) on delete cascade,
  status text not null check (status in ('attending', 'declined', 'tentative')),
  guest_count integer not null check (guest_count between 0 and 25),
  attendee_names jsonb not null default '[]'::jsonb check (jsonb_typeof(attendee_names) = 'array'),
  dietary_notes text check (dietary_notes is null or char_length(dietary_notes) <= 500),
  travel_notes text check (travel_notes is null or char_length(travel_notes) <= 500),
  needs_accommodation boolean not null default false,
  message text check (message is null or char_length(message) <= 1000),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rsvps_household_event_unique unique (household_id, event_id),
  constraint rsvps_guest_count_matches_status check (
    (status = 'declined' and guest_count = 0) or
    (status = 'attending' and guest_count >= 1) or
    (status = 'tentative' and guest_count >= 0)
  )
);

create index if not exists idx_rsvps_event_status on public.rsvps (event_id, status);

drop trigger if exists trg_rsvps_updated_at on public.rsvps;
create trigger trg_rsvps_updated_at
  before update on public.rsvps
  for each row execute function public.set_updated_at();

-- 7. Digital blessing wall (pre-moderated)
create table if not exists public.blessings (
  id uuid primary key default gen_random_uuid(),
  household_id uuid references public.households(id) on delete set null,
  author_name text not null check (char_length(author_name) between 1 and 80),
  relationship_label text check (relationship_label is null or char_length(relationship_label) <= 60),
  message text not null check (char_length(message) between 2 and 1000),
  scripture_ref text check (scripture_ref is null or char_length(scripture_ref) <= 80),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  is_pinned boolean not null default false,
  amen_count integer not null default 0 check (amen_count >= 0),
  ip_hash text check (ip_hash is null or ip_hash ~ '^[a-f0-9]{64}$'),
  moderated_by uuid references public.admin_users(user_id) on delete set null,
  moderated_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_blessings_approved_feed
  on public.blessings (is_pinned desc, created_at desc)
  where status = 'approved';

create index if not exists idx_blessings_pending_queue
  on public.blessings (created_at asc)
  where status = 'pending';

-- Deduplicated Amen/Heart reactions
create table if not exists public.blessing_reactions (
  blessing_id uuid not null references public.blessings(id) on delete cascade,
  reactor_hash text not null check (reactor_hash ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default now(),
  primary key (blessing_id, reactor_hash)
);

-- 8. Wedding gallery albums & items (quarantined guest uploads)
create table if not exists public.gallery_albums (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null check (char_length(title) between 1 and 80),
  description text check (description is null or char_length(description) <= 300),
  is_public boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.gallery_albums(id) on delete cascade,
  household_id uuid references public.households(id) on delete set null,
  storage_bucket text not null check (storage_bucket in ('guest-uploads', 'public-media')),
  storage_path text not null check (char_length(storage_path) between 3 and 260),
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  file_size_bytes integer not null check (file_size_bytes between 1 and 8388608),
  caption text check (caption is null or char_length(caption) <= 240),
  alt_text text not null default 'Wedding gallery photograph' check (char_length(alt_text) between 1 and 200),
  uploader_name text check (uploader_name is null or char_length(uploader_name) <= 80),
  source text not null default 'guest_upload' check (source in ('curated', 'guest_upload')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  ip_hash text check (ip_hash is null or ip_hash ~ '^[a-f0-9]{64}$'),
  moderated_by uuid references public.admin_users(user_id) on delete set null,
  moderated_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_gallery_items_approved
  on public.gallery_items (album_id, created_at desc)
  where status = 'approved';

create index if not exists idx_gallery_items_pending
  on public.gallery_items (created_at asc)
  where status = 'pending';

-- 9. Wedding announcements
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.wedding_events(id) on delete set null,
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 2 and 1000),
  severity text not null default 'info' check (severity in ('info', 'important', 'urgent')),
  is_pinned boolean not null default false,
  is_active boolean not null default true,
  expires_at timestamptz,
  created_by uuid references public.admin_users(user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_announcements_active
  on public.announcements (is_pinned desc, created_at desc)
  where is_active = true;

drop trigger if exists trg_announcements_updated_at on public.announcements;
create trigger trg_announcements_updated_at
  before update on public.announcements
  for each row execute function public.set_updated_at();

-- 10. Persistent rate-limit sliding-window buckets (Postgres fallback / default)
create table if not exists public.rate_limits (
  bucket_key text not null,
  window_start timestamptz not null,
  request_count integer not null default 1 check (request_count >= 1),
  primary key (bucket_key, window_start)
);

-- 11. Append-only immutable admin audit logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_role text,
  action text not null check (char_length(action) between 1 and 80),
  entity_type text not null check (char_length(entity_type) between 1 and 60),
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created_at on public.audit_logs (created_at desc);

create or replace function public.prevent_audit_log_mutation()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  raise exception 'audit_logs are append-only and cannot be modified or deleted';
end;
$$;

drop trigger if exists trg_audit_logs_immutable on public.audit_logs;
create trigger trg_audit_logs_immutable
  before update or delete on public.audit_logs
  for each row execute function public.prevent_audit_log_mutation();
