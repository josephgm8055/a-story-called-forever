-- 0002_rls_and_rpcs.sql
-- Least-privilege Row Level Security policies and hardened SECURITY DEFINER RPCs.
-- Default posture: DENY ALL unless explicitly granted.

-- Role helper (SECURITY DEFINER with fixed search_path to avoid RLS recursion)
create or replace function public.has_admin_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.user_id = auth.uid()
      and au.role = any(allowed_roles)
  );
$$;

revoke all on function public.has_admin_role(text[]) from public;
grant execute on function public.has_admin_role(text[]) to authenticated, service_role;

-- Enable RLS on EVERY table
alter table public.site_settings enable row level security;
alter table public.admin_users enable row level security;
alter table public.wedding_events enable row level security;
alter table public.households enable row level security;
alter table public.household_event_invites enable row level security;
alter table public.rsvps enable row level security;
alter table public.blessings enable row level security;
alter table public.blessing_reactions enable row level security;
alter table public.gallery_albums enable row level security;
alter table public.gallery_items enable row level security;
alter table public.announcements enable row level security;
alter table public.rate_limits enable row level security;
alter table public.audit_logs enable row level security;

-- 1. site_settings: public read, owner/editor update
drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings
  for select to anon, authenticated
  using (true);

drop policy if exists site_settings_admin_update on public.site_settings;
create policy site_settings_admin_update on public.site_settings
  for update to authenticated
  using (public.has_admin_role(array['owner', 'editor']))
  with check (public.has_admin_role(array['owner', 'editor']));

-- 2. admin_users: user can inspect self; owner manages allowlist
drop policy if exists admin_users_read_self_or_owner on public.admin_users;
create policy admin_users_read_self_or_owner on public.admin_users
  for select to authenticated
  using (user_id = auth.uid() or public.has_admin_role(array['owner']));

drop policy if exists admin_users_owner_write on public.admin_users;
create policy admin_users_owner_write on public.admin_users
  for all to authenticated
  using (public.has_admin_role(array['owner']))
  with check (public.has_admin_role(array['owner']));

-- 3. wedding_events: public reads public events; owner/editor manage all
drop policy if exists wedding_events_public_read on public.wedding_events;
create policy wedding_events_public_read on public.wedding_events
  for select to anon, authenticated
  using (is_public = true or public.has_admin_role(array['owner', 'editor', 'moderator']));

drop policy if exists wedding_events_admin_write on public.wedding_events;
create policy wedding_events_admin_write on public.wedding_events
  for all to authenticated
  using (public.has_admin_role(array['owner', 'editor']))
  with check (public.has_admin_role(array['owner', 'editor']));

-- 4. households: ZERO anon/moderator access (strict PII isolation)
drop policy if exists households_owner_editor_select on public.households;
create policy households_owner_editor_select on public.households
  for select to authenticated
  using (public.has_admin_role(array['owner', 'editor']));

drop policy if exists households_owner_editor_insert on public.households;
create policy households_owner_editor_insert on public.households
  for insert to authenticated
  with check (public.has_admin_role(array['owner', 'editor']));

drop policy if exists households_owner_editor_update on public.households;
create policy households_owner_editor_update on public.households
  for update to authenticated
  using (public.has_admin_role(array['owner', 'editor']))
  with check (public.has_admin_role(array['owner', 'editor']));

drop policy if exists households_owner_delete on public.households;
create policy households_owner_delete on public.households
  for delete to authenticated
  using (public.has_admin_role(array['owner']));

-- 5. household_event_invites: owner/editor only
drop policy if exists household_invites_admin_all on public.household_event_invites;
create policy household_invites_admin_all on public.household_event_invites
  for all to authenticated
  using (public.has_admin_role(array['owner', 'editor']))
  with check (public.has_admin_role(array['owner', 'editor']));

-- 6. rsvps: ZERO anon direct access; owner/editor manage; moderator denied PII notes
drop policy if exists rsvps_owner_editor_read on public.rsvps;
create policy rsvps_owner_editor_read on public.rsvps
  for select to authenticated
  using (public.has_admin_role(array['owner', 'editor']));

drop policy if exists rsvps_owner_editor_write on public.rsvps;
create policy rsvps_owner_editor_write on public.rsvps
  for all to authenticated
  using (public.has_admin_role(array['owner', 'editor']))
  with check (public.has_admin_role(array['owner', 'editor']));

-- 7. blessings: public reads ONLY approved; admins read all; moderators/editors/owners moderate
drop policy if exists blessings_public_read_approved on public.blessings;
create policy blessings_public_read_approved on public.blessings
  for select to anon, authenticated
  using (
    status = 'approved'
    or public.has_admin_role(array['owner', 'editor', 'moderator'])
  );

drop policy if exists blessings_admin_moderate on public.blessings;
create policy blessings_admin_moderate on public.blessings
  for update to authenticated
  using (public.has_admin_role(array['owner', 'editor', 'moderator']))
  with check (public.has_admin_role(array['owner', 'editor', 'moderator']));

drop policy if exists blessings_owner_editor_delete on public.blessings;
create policy blessings_owner_editor_delete on public.blessings
  for delete to authenticated
  using (public.has_admin_role(array['owner', 'editor']));

-- 8. blessing_reactions: server-only (service_role) via RPC

-- 9. gallery_albums: public reads public albums; owner/editor manage
drop policy if exists gallery_albums_public_read on public.gallery_albums;
create policy gallery_albums_public_read on public.gallery_albums
  for select to anon, authenticated
  using (is_public = true or public.has_admin_role(array['owner', 'editor', 'moderator']));

drop policy if exists gallery_albums_admin_write on public.gallery_albums;
create policy gallery_albums_admin_write on public.gallery_albums
  for all to authenticated
  using (public.has_admin_role(array['owner', 'editor']))
  with check (public.has_admin_role(array['owner', 'editor']));

-- 10. gallery_items: public reads ONLY approved items in public-media; moderators/editors/owners review all
drop policy if exists gallery_items_public_read_approved on public.gallery_items;
create policy gallery_items_public_read_approved on public.gallery_items
  for select to anon, authenticated
  using (
    (status = 'approved' and storage_bucket = 'public-media')
    or public.has_admin_role(array['owner', 'editor', 'moderator'])
  );

drop policy if exists gallery_items_admin_moderate on public.gallery_items;
create policy gallery_items_admin_moderate on public.gallery_items
  for update to authenticated
  using (public.has_admin_role(array['owner', 'editor', 'moderator']))
  with check (public.has_admin_role(array['owner', 'editor', 'moderator']));

drop policy if exists gallery_items_owner_editor_delete on public.gallery_items;
create policy gallery_items_owner_editor_delete on public.gallery_items
  for delete to authenticated
  using (public.has_admin_role(array['owner', 'editor']));

-- 11. announcements: public reads active unexpired; owner/editor manage; moderator read
drop policy if exists announcements_public_read on public.announcements;
create policy announcements_public_read on public.announcements
  for select to anon, authenticated
  using (
    (is_active = true and (expires_at is null or expires_at > now()))
    or public.has_admin_role(array['owner', 'editor', 'moderator'])
  );

drop policy if exists announcements_owner_editor_write on public.announcements;
create policy announcements_owner_editor_write on public.announcements
  for all to authenticated
  using (public.has_admin_role(array['owner', 'editor']))
  with check (public.has_admin_role(array['owner', 'editor']));

-- 12. rate_limits: no direct anon/authenticated access (service_role RPC only)

-- 13. audit_logs: append-only, owner SELECT only
drop policy if exists audit_logs_owner_read on public.audit_logs;
create policy audit_logs_owner_read on public.audit_logs
  for select to authenticated
  using (public.has_admin_role(array['owner']));

drop policy if exists audit_logs_admin_insert on public.audit_logs;
create policy audit_logs_admin_insert on public.audit_logs
  for insert to authenticated
  with check (
    public.has_admin_role(array['owner', 'editor', 'moderator'])
    and (actor_user_id is null or actor_user_id = auth.uid())
  );

-- Defense-in-depth table & column privilege hardening
revoke all on public.households from anon;
revoke all on public.household_event_invites from anon;
revoke all on public.rsvps from anon;
revoke all on public.admin_users from anon;
revoke all on public.blessing_reactions from anon, authenticated;
revoke all on public.rate_limits from anon, authenticated;
revoke all on public.audit_logs from anon;

-- Prevent anon & authenticated from reading internal ip_hash / moderation metadata directly
revoke select on public.blessings from anon, authenticated;
grant select (
  id, author_name, relationship_label, message, scripture_ref,
  status, is_pinned, amen_count, created_at
) on public.blessings to anon;
grant select (
  id, household_id, author_name, relationship_label, message, scripture_ref,
  status, is_pinned, amen_count, moderated_by, moderated_at, created_at
) on public.blessings to authenticated;

revoke select on public.gallery_items from anon, authenticated;
grant select (
  id, album_id, storage_bucket, storage_path, mime_type, file_size_bytes,
  caption, alt_text, uploader_name, source, status, created_at
) on public.gallery_items to anon;
grant select (
  id, album_id, household_id, storage_bucket, storage_path, mime_type, file_size_bytes,
  caption, alt_text, uploader_name, source, status, moderated_by, moderated_at, created_at
) on public.gallery_items to authenticated;

-- =============================================================================
-- Server-only SECURITY DEFINER RPCs (granted strictly to service_role so callers
-- cannot bypass Next.js server validation, HMAC token hashing, or rate limits).
-- =============================================================================

-- 1. Lookup safe invitation payload by pre-computed HMAC-SHA256 token_hash
create or replace function public.lookup_invitation_by_token_hash(p_token_hash text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_household record;
  v_settings record;
  v_events jsonb;
begin
  if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then
    return null;
  end if;

  select h.id, h.display_label, h.salutation, h.side, h.language_pref, h.max_seats
  into v_household
  from public.households h
  where h.token_hash = p_token_hash
    and h.is_active = true;

  if not found then
    return null;
  end if;

  select s.is_rsvp_open, s.rsvp_deadline_at, s.wedding_phase, s.primary_timezone
  into v_settings
  from public.site_settings s
  where s.id = 1;

  select coalesce(jsonb_agg(ev order by ev_sort), '[]'::jsonb)
  into v_events
  from (
    select
      e.sort_order as ev_sort,
      jsonb_build_object(
        'event_id', e.id,
        'slug', e.slug,
        'title', e.title,
        'subtitle', e.subtitle,
        'event_type', e.event_type,
        'starts_at', e.starts_at,
        'ends_at', e.ends_at,
        'venue_name', e.venue_name,
        'venue_address', e.venue_address,
        'dress_code', e.dress_code,
        'max_seats', coalesce(hei.max_seats_override, v_household.max_seats),
        'rsvp', case
          when r.id is null then null
          else jsonb_build_object(
            'status', r.status,
            'guest_count', r.guest_count,
            'attendee_names', r.attendee_names,
            'dietary_notes', r.dietary_notes,
            'travel_notes', r.travel_notes,
            'needs_accommodation', r.needs_accommodation,
            'message', r.message,
            'updated_at', r.updated_at
          )
        end
      ) as ev
    from public.household_event_invites hei
    join public.wedding_events e on e.id = hei.event_id
    left join public.rsvps r on r.household_id = v_household.id and r.event_id = e.id
    where hei.household_id = v_household.id
  ) sub;

  -- Explicitly omits phone_e164, email, notes, token_hash, token_hint
  return jsonb_build_object(
    'display_label', v_household.display_label,
    'salutation', v_household.salutation,
    'side', v_household.side,
    'language_pref', v_household.language_pref,
    'max_seats', v_household.max_seats,
    'is_rsvp_open', coalesce(v_settings.is_rsvp_open, false),
    'rsvp_deadline_at', v_settings.rsvp_deadline_at,
    'wedding_phase', coalesce(v_settings.wedding_phase, 'pre_wedding'),
    'primary_timezone', coalesce(v_settings.primary_timezone, 'Asia/Kolkata'),
    'events', v_events
  );
end;
$$;

revoke all on function public.lookup_invitation_by_token_hash(text) from public, anon, authenticated;
grant execute on function public.lookup_invitation_by_token_hash(text) to service_role;

-- 2. Atomic RSVP submission enforcing active token, deadline, invited event, and seat limit
create or replace function public.submit_rsvp_atomic(
  p_token_hash text,
  p_event_id uuid,
  p_status text,
  p_guest_count integer,
  p_attendee_names jsonb default '[]'::jsonb,
  p_dietary_notes text default null,
  p_travel_notes text default null,
  p_needs_accommodation boolean default false,
  p_message text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_household record;
  v_max_seats integer;
  v_settings record;
  v_rsvp record;
begin
  if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'INVALID_TOKEN' using errcode = '28000';
  end if;

  select s.is_rsvp_open, s.rsvp_deadline_at
  into v_settings
  from public.site_settings s
  where s.id = 1;

  if not coalesce(v_settings.is_rsvp_open, false) then
    raise exception 'RSVP_CLOSED' using errcode = 'P0001';
  end if;

  if v_settings.rsvp_deadline_at is not null and now() > v_settings.rsvp_deadline_at then
    raise exception 'RSVP_DEADLINE_PASSED' using errcode = 'P0001';
  end if;

  select h.id, h.max_seats
  into v_household
  from public.households h
  where h.token_hash = p_token_hash
    and h.is_active = true
  for share;

  if not found then
    raise exception 'INVALID_TOKEN' using errcode = '28000';
  end if;

  select coalesce(hei.max_seats_override, v_household.max_seats)
  into v_max_seats
  from public.household_event_invites hei
  where hei.household_id = v_household.id
    and hei.event_id = p_event_id;

  if not found then
    raise exception 'EVENT_NOT_INVITED' using errcode = '42501';
  end if;

  if p_status = 'declined' and p_guest_count <> 0 then
    raise exception 'INVALID_GUEST_COUNT' using errcode = '22023';
  end if;

  if p_status = 'attending' and (p_guest_count < 1 or p_guest_count > v_max_seats) then
    raise exception 'SEAT_LIMIT_EXCEEDED' using errcode = '22023';
  end if;

  if p_status = 'tentative' and (p_guest_count < 0 or p_guest_count > v_max_seats) then
    raise exception 'SEAT_LIMIT_EXCEEDED' using errcode = '22023';
  end if;

  insert into public.rsvps (
    household_id,
    event_id,
    status,
    guest_count,
    attendee_names,
    dietary_notes,
    travel_notes,
    needs_accommodation,
    message
  )
  values (
    v_household.id,
    p_event_id,
    p_status,
    p_guest_count,
    coalesce(p_attendee_names, '[]'::jsonb),
    p_dietary_notes,
    p_travel_notes,
    coalesce(p_needs_accommodation, false),
    p_message
  )
  on conflict (household_id, event_id) do update set
    status = excluded.status,
    guest_count = excluded.guest_count,
    attendee_names = excluded.attendee_names,
    dietary_notes = excluded.dietary_notes,
    travel_notes = excluded.travel_notes,
    needs_accommodation = excluded.needs_accommodation,
    message = excluded.message,
    updated_at = now()
  returning id, status, guest_count, updated_at into v_rsvp;

  return jsonb_build_object(
    'rsvp_id', v_rsvp.id,
    'event_id', p_event_id,
    'status', v_rsvp.status,
    'guest_count', v_rsvp.guest_count,
    'max_seats', v_max_seats,
    'updated_at', v_rsvp.updated_at
  );
end;
$$;

revoke all on function public.submit_rsvp_atomic(text, uuid, text, integer, jsonb, text, text, boolean, text) from public, anon, authenticated;
grant execute on function public.submit_rsvp_atomic(text, uuid, text, integer, jsonb, text, text, boolean, text) to service_role;

-- 3. Deduplicated Amen/Heart blessing reaction toggle
create or replace function public.toggle_blessing_reaction(
  p_blessing_id uuid,
  p_reactor_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
  v_deleted boolean := false;
  v_count integer;
begin
  if p_reactor_hash is null or p_reactor_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'INVALID_REACTOR' using errcode = '22023';
  end if;

  select b.status into v_status
  from public.blessings b
  where b.id = p_blessing_id
  for update;

  if v_status is distinct from 'approved' then
    raise exception 'BLESSING_NOT_FOUND' using errcode = 'P0002';
  end if;

  delete from public.blessing_reactions
  where blessing_id = p_blessing_id and reactor_hash = p_reactor_hash;

  if found then
    v_deleted := true;
    update public.blessings
    set amen_count = greatest(0, amen_count - 1)
    where id = p_blessing_id
    returning amen_count into v_count;
  else
    insert into public.blessing_reactions (blessing_id, reactor_hash)
    values (p_blessing_id, p_reactor_hash);
    update public.blessings
    set amen_count = amen_count + 1
    where id = p_blessing_id
    returning amen_count into v_count;
  end if;

  return jsonb_build_object(
    'blessing_id', p_blessing_id,
    'reacted', not v_deleted,
    'amen_count', v_count
  );
end;
$$;

revoke all on function public.toggle_blessing_reaction(uuid, text) from public, anon, authenticated;
grant execute on function public.toggle_blessing_reaction(uuid, text) to service_role;

-- 4. Atomic persistent rate limiter (fixed window bucket)
create or replace function public.check_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_window_start timestamptz;
  v_count integer;
begin
  if p_limit <= 0 or p_window_seconds <= 0 then
    return false;
  end if;

  v_window_start := to_timestamp(
    floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds
  );

  insert into public.rate_limits (bucket_key, window_start, request_count)
  values (p_key, v_window_start, 1)
  on conflict (bucket_key, window_start) do update
    set request_count = public.rate_limits.request_count + 1
  returning request_count into v_count;

  -- Opportunistic cleanup of expired buckets older than 24h
  if random() < 0.02 then
    delete from public.rate_limits
    where window_start < now() - interval '24 hours';
  end if;

  return v_count <= p_limit;
end;
$$;

revoke all on function public.check_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;
