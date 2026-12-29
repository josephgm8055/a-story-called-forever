-- Structural setup template ONLY. Zero fake guest records or real PII.
-- Replace dates before opening RSVP to real guests.

insert into public.site_settings (
  id,
  wedding_phase,
  is_rsvp_open,
  rsvp_deadline_at,
  is_guest_upload_enabled,
  is_blessing_wall_open,
  primary_timezone
)
values (
  1,
  'pre_wedding',
  false,
  null,
  false,
  true,
  'Asia/Kolkata'
)
on conflict (id) do nothing;

insert into public.wedding_events (slug, title, subtitle, event_type, venue_name, venue_address, is_public, sort_order)
values
  (
    'holy-matrimony',
    'Holy Matrimony (Syro-Malabar Qurbana)',
    'Kothanalloor Parish Ceremony',
    'holy_matrimony',
    'St. Thomas Mount Syro-Malabar Catholic Church',
    'Kothanalloor, Kanakkary P.O., Kerala 686632',
    true,
    1
  ),
  (
    'reception',
    'Wedding Reception',
    'Parish Hall Celebration',
    'reception',
    'St. Thomas Mount Parish Hall',
    'PG5M+8G4, Kothanalloor, Kanakkary, Kerala 686632',
    true,
    2
  )
on conflict (slug) do nothing;

insert into public.gallery_albums (slug, title, description, is_public, sort_order)
values
  ('engagement', 'Engagement & Pre-Wedding', 'Curated portraits before the wedding day.', true, 1),
  ('guest-moments', 'Guest Moments', 'Moderated candid photographs shared by family and friends.', true, 2)
on conflict (slug) do nothing;

-- To provision your first owner admin AFTER creating the user in Supabase Auth:
-- insert into public.admin_users (user_id, role, display_name)
-- values ('<AUTH_USER_UUID>', 'owner', 'Wedding Admin');
