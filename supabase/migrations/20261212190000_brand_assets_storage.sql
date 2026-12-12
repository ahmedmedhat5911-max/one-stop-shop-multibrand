-- Persistent per-brand media storage with per-brand write permissions.
-- Public downloads are intentional for storefront assets; uploads and management remain protected.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'brand-assets',
  'brand-assets',
  true,
  8388608,
  array['image/jpeg','image/png','image/webp','image/gif','image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Brand teams read their asset metadata" on storage.objects;
create policy "Brand teams read their asset metadata"
on storage.objects for select to authenticated
using (
  bucket_id = 'brand-assets'
  and exists (
    select 1 from public.brands b
    where b.id::text = (storage.foldername(name))[1]
      and public.has_brand_role(b.id, array['owner','admin','editor','viewer'])
  )
);

drop policy if exists "Brand teams upload their own assets" on storage.objects;
create policy "Brand teams upload their own assets"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'brand-assets'
  and exists (
    select 1 from public.brands b
    where b.id::text = (storage.foldername(name))[1]
      and public.has_brand_permission(
        b.id,
        case when (storage.foldername(name))[2] = 'brand'
          then 'brand.settings'
          else 'catalog.manage'
        end
      )
  )
);

drop policy if exists "Brand teams update their own assets" on storage.objects;
create policy "Brand teams update their own assets"
on storage.objects for update to authenticated
using (
  bucket_id = 'brand-assets'
  and exists (
    select 1 from public.brands b
    where b.id::text = (storage.foldername(name))[1]
      and public.has_brand_permission(
        b.id,
        case when (storage.foldername(name))[2] = 'brand'
          then 'brand.settings'
          else 'catalog.manage'
        end
      )
  )
)
with check (
  bucket_id = 'brand-assets'
  and exists (
    select 1 from public.brands b
    where b.id::text = (storage.foldername(name))[1]
      and public.has_brand_permission(
        b.id,
        case when (storage.foldername(name))[2] = 'brand'
          then 'brand.settings'
          else 'catalog.manage'
        end
      )
  )
);

drop policy if exists "Brand teams delete their own assets" on storage.objects;
create policy "Brand teams delete their own assets"
on storage.objects for delete to authenticated
using (
  bucket_id = 'brand-assets'
  and exists (
    select 1 from public.brands b
    where b.id::text = (storage.foldername(name))[1]
      and public.has_brand_permission(
        b.id,
        case when (storage.foldername(name))[2] = 'brand'
          then 'brand.settings'
          else 'catalog.manage'
        end
      )
  )
);
