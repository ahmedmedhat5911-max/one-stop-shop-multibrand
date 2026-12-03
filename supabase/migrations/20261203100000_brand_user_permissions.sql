-- Granular brand-member access and secure user invitations.
alter table public.brand_members
  add column if not exists permissions jsonb not null default '{}'::jsonb,
  add column if not exists is_active boolean not null default true;

update public.brand_members
set permissions = case role
  when 'owner' then '{"brand.view":true,"brand.settings":true,"catalog.view":true,"catalog.manage":true,"bookings.view":true,"bookings.manage":true,"reports.view":true,"team.manage":true}'::jsonb
  when 'admin' then '{"brand.view":true,"brand.settings":true,"catalog.view":true,"catalog.manage":true,"bookings.view":true,"bookings.manage":true,"reports.view":true,"team.manage":true}'::jsonb
  when 'editor' then '{"brand.view":true,"brand.settings":false,"catalog.view":true,"catalog.manage":true,"bookings.view":true,"bookings.manage":false,"reports.view":false,"team.manage":false}'::jsonb
  else '{"brand.view":true,"brand.settings":false,"catalog.view":true,"catalog.manage":false,"bookings.view":true,"bookings.manage":false,"reports.view":false,"team.manage":false}'::jsonb
end
where permissions = '{}'::jsonb;

create or replace function public.has_brand_permission(target_brand uuid, permission_key text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_platform_admin() or exists (
    select 1
    from public.brand_members bm
    where bm.brand_id = target_brand
      and bm.user_id = (select auth.uid())
      and bm.is_active = true
      and (
        bm.role in ('owner','admin')
        or coalesce((bm.permissions ->> permission_key)::boolean, false)
      )
  );
$$;

revoke all on function public.has_brand_permission(uuid, text) from public;
grant execute on function public.has_brand_permission(uuid, text) to authenticated;

-- A suspended membership cannot retain access through role-based checks.
create or replace function public.has_brand_role(target_brand uuid, allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_platform_admin() or exists (
    select 1 from public.brand_members bm
    where bm.brand_id = target_brand
      and bm.user_id = (select auth.uid())
      and bm.is_active = true
      and bm.role = any(allowed_roles)
  );
$$;

drop policy if exists "Brand managers update their brand" on public.brands;
create policy "Brand managers update their brand" on public.brands
for update to authenticated
using (public.has_brand_permission(id, 'brand.settings'))
with check (public.has_brand_permission(id, 'brand.settings'));

drop policy if exists "Brand teams manage categories" on public.categories;
create policy "Brand teams manage categories" on public.categories
for all to authenticated
using (public.has_brand_permission(brand_id, 'catalog.manage'))
with check (public.has_brand_permission(brand_id, 'catalog.manage'));

drop policy if exists "Brand teams manage services" on public.services;
create policy "Brand teams manage services" on public.services
for all to authenticated
using (public.has_brand_permission(brand_id, 'catalog.manage'))
with check (
  public.has_brand_permission(brand_id, 'catalog.manage')
  and exists (select 1 from public.categories c where c.id = category_id and c.brand_id = brand_id)
);

drop policy if exists "Brand teams read bookings" on public.bookings;
create policy "Brand teams read bookings" on public.bookings
for select to authenticated
using (public.has_brand_permission(brand_id, 'bookings.view'));

drop policy if exists "Brand managers update bookings" on public.bookings;
create policy "Brand managers update bookings" on public.bookings
for update to authenticated
using (public.has_brand_permission(brand_id, 'bookings.manage'))
with check (public.has_brand_permission(brand_id, 'bookings.manage'));

-- Only platform admins can inspect every membership; members can still inspect their own row.
drop policy if exists "Users read own memberships" on public.brand_members;
create policy "Users read own memberships" on public.brand_members
for select to authenticated
using (
  user_id = (select auth.uid())
  or public.is_platform_admin()
  or public.has_brand_role(brand_id, array['owner','admin'])
);

comment on column public.brand_members.permissions is
  'Per-brand permission overrides. Supported keys: brand.view, brand.settings, catalog.view, catalog.manage, bookings.view, bookings.manage, reports.view, team.manage.';
comment on column public.brand_members.is_active is
  'False disables this user membership for the specific brand without deleting the Auth account.';
