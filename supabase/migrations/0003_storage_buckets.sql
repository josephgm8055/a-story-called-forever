-- 0003_storage_buckets.sql
-- Storage bucket setup & quarantine policies.
--   - `guest-uploads` is strictly PRIVATE (quarantine until moderated, verified via magic bytes & EXIF-stripped).
--   - `public-media` is public-read, admin/server-write only (receives approved gallery items & curated media).
--   - `private-assets` is strictly PRIVATE (signed URL access only).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'guest-uploads',
    'guest-uploads',
    false,
    8388608,
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'public-media',
    'public-media',
    true,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/mp4', 'audio/webm']
  ),
  (
    'private-assets',
    'private-assets',
    false,
    8388608,
    array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
  )
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read strictly for `public-media`
drop policy if exists storage_public_media_read on storage.objects;
create policy storage_public_media_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'public-media');

-- Admin write on `public-media`
drop policy if exists storage_public_media_admin_write on storage.objects;
create policy storage_public_media_admin_write on storage.objects
  for all to authenticated
  using (bucket_id = 'public-media' and public.has_admin_role(array['owner', 'editor']))
  with check (bucket_id = 'public-media' and public.has_admin_role(array['owner', 'editor']));

-- Private quarantine bucket: NO anon/public read. Moderators/editors/owners inspect via signed URLs.
drop policy if exists storage_guest_uploads_admin_read on storage.objects;
create policy storage_guest_uploads_admin_read on storage.objects
  for select to authenticated
  using (
    bucket_id = 'guest-uploads'
    and public.has_admin_role(array['owner', 'editor', 'moderator'])
  );

drop policy if exists storage_guest_uploads_admin_delete on storage.objects;
create policy storage_guest_uploads_admin_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'guest-uploads'
    and public.has_admin_role(array['owner', 'editor', 'moderator'])
  );

-- Private assets: owner/editor only
drop policy if exists storage_private_assets_admin on storage.objects;
create policy storage_private_assets_admin on storage.objects
  for all to authenticated
  using (
    bucket_id = 'private-assets'
    and public.has_admin_role(array['owner', 'editor'])
  )
  with check (
    bucket_id = 'private-assets'
    and public.has_admin_role(array['owner', 'editor'])
  );
