-- Ensures the Betrothal (Engagement) event exists alongside Holy Matrimony
-- and Reception with confirmed real times and Nambiyakulam/Mannar parish names.

insert into public.wedding_events (
  slug,
  title,
  subtitle,
  event_type,
  starts_at,
  venue_name,
  venue_address,
  is_public,
  sort_order
)
values
  (
    'betrothal',
    'Betrothal (Manassammatham)',
    'Mannar Parish Ceremony · 12:00 Noon (Lunch at Parish Hall)',
    'betrothal',
    '2027-01-16T12:00:00+05:30',
    'St. Mary''s Mount Syro-Malabar Church · Mannar',
    'QFG9+C4F, Mannar, Poozhikol, Kerala 686604',
    true,
    1
  ),
  (
    'holy-matrimony',
    'Holy Matrimony (Syro-Malabar Qurbana)',
    'Nambiyakulam Parish Ceremony · 11:00 AM',
    'holy_matrimony',
    '2027-01-23T11:00:00+05:30',
    'St. Thomas Mount Church · Nambiyakulam',
    'Nambiyakulam, Kanakkary P.O., Kerala 686632',
    true,
    2
  ),
  (
    'reception',
    'Wedding Reception',
    'Parish Hall Celebration · 1:00 PM',
    'reception',
    '2027-01-23T13:00:00+05:30',
    'St. Thomas Mount Parish Hall · Nambiyakulam',
    'PG5M+8G4, Nambiyakulam, Kanakkary, Kerala 686632',
    true,
    3
  )
on conflict (slug) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  event_type = excluded.event_type,
  starts_at = excluded.starts_at,
  venue_name = excluded.venue_name,
  venue_address = excluded.venue_address,
  is_public = excluded.is_public,
  sort_order = excluded.sort_order;
