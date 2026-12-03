-- ONE STOP SHOP: multi-brand foundation
-- Run once in Supabase SQL Editor after taking a database backup.
-- Existing catalogue rows are preserved and assigned to the initial platform brand.

create extension if not exists pgcrypto;

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  industry text,
  description text,
  logo_url text,
  cover_url text,
  phone text,
  whatsapp text,
  email text,
  website text,
  social_links jsonb not null default '{}'::jsonb,
  theme jsonb not null default '{"primary":"#651b2b","secondary":"#d4af37","background":"#f7f1e8","surface":"#ffffff","text":"#24151a","font":"Cairo","layout":"editorial"}'::jsonb,
  status text not null default 'active' check (status in ('draft','active','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.brand_members (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner','admin','editor','viewer')),
  created_at timestamptz not null default now(),
  unique (brand_id, user_id)
);

-- Create the initial platform brand. Existing categories/services/bookings are attached below.
insert into public.brands (name, slug, industry, description, status)
values ('ONE STOP SHOP', 'one-stop-shop', 'Multi-category marketplace', 'المنصة الرئيسية متعددة البراندات', 'active')
on conflict (slug) do nothing;

alter table public.categories add column if not exists brand_id uuid references public.brands(id) on delete cascade;
alter table public.services add column if not exists brand_id uuid references public.brands(id) on delete cascade;
alter table public.bookings add column if not exists brand_id uuid references public.brands(id) on delete cascade;

update public.categories
set brand_id = (select id from public.brands where slug = 'one-stop-shop')
where brand_id is null;

update public.services s
set brand_id = c.brand_id
from public.categories c
where s.category_id = c.id and s.brand_id is null;

update public.bookings b
set brand_id = coalesce(
  (select s.brand_id from public.services s where s.id = b.service_id),
  (select id from public.brands where slug = 'one-stop-shop')
)
where b.brand_id is null;

alter table public.categories alter column brand_id set not null;
alter table public.services alter column brand_id set not null;
alter table public.bookings alter column brand_id set not null;

create index if not exists idx_categories_brand_sort on public.categories(brand_id, sort_order);
create index if not exists idx_services_brand_category_sort on public.services(brand_id, category_id, sort_order);
create index if not exists idx_bookings_brand_created on public.bookings(brand_id, created_at desc);
create index if not exists idx_brand_members_user on public.brand_members(user_id);
create index if not exists idx_brand_members_brand on public.brand_members(brand_id);

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.platform_admins pa
    where pa.user_id = (select auth.uid())
  );
$$;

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
      and bm.role = any(allowed_roles)
  );
$$;

revoke all on function public.is_platform_admin() from public;
revoke all on function public.has_brand_role(uuid, text[]) from public;
grant execute on function public.is_platform_admin() to authenticated;
grant execute on function public.has_brand_role(uuid, text[]) to authenticated;

alter table public.brands enable row level security;
alter table public.platform_admins enable row level security;
alter table public.brand_members enable row level security;
alter table public.categories enable row level security;
alter table public.services enable row level security;
alter table public.bookings enable row level security;

-- Remove legacy broad policies. PostgreSQL combines permissive policies with OR.
drop policy if exists "Public can view categories" on public.categories;
drop policy if exists "Public can view services" on public.services;
drop policy if exists "Anyone can submit a booking" on public.bookings;

-- Grants: public visitors can only read active brand catalogues and submit booking requests.
revoke all on public.brands, public.platform_admins, public.brand_members from anon, authenticated;
revoke all on public.categories, public.services, public.bookings from anon, authenticated;
grant select on public.brands, public.categories, public.services to anon, authenticated;
grant insert on public.bookings to anon, authenticated;
grant select, insert, update, delete on public.brands, public.brand_members, public.categories, public.services, public.bookings to authenticated;
grant select on public.platform_admins to authenticated;
grant all on public.brands, public.platform_admins, public.brand_members, public.categories, public.services, public.bookings to service_role;

-- Platform administrators may manage all brands. Members can read their own brand.
drop policy if exists "Active brands are public" on public.brands;
create policy "Active brands are public" on public.brands
for select to anon, authenticated using (status = 'active');
drop policy if exists "Members and platform admins read brands" on public.brands;
create policy "Members and platform admins read brands" on public.brands
for select to authenticated using (public.has_brand_role(id, array['owner','admin','editor','viewer']));
drop policy if exists "Platform admins manage brands" on public.brands;
create policy "Platform admins manage brands" on public.brands
for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
drop policy if exists "Brand managers update their brand" on public.brands;
create policy "Brand managers update their brand" on public.brands
for update to authenticated using (public.has_brand_role(id, array['owner','admin'])) with check (public.has_brand_role(id, array['owner','admin']));

-- A user can see their own platform-admin row only; the function checks admin status without recursion.
drop policy if exists "Admins can verify own admin record" on public.platform_admins;
create policy "Admins can verify own admin record" on public.platform_admins
for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Platform admins manage platform admins" on public.platform_admins;
create policy "Platform admins manage platform admins" on public.platform_admins
for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());

-- Membership: members can see their own memberships; brand owners/admins and platform admins manage members.
drop policy if exists "Users read own memberships" on public.brand_members;
create policy "Users read own memberships" on public.brand_members
for select to authenticated using (user_id = (select auth.uid()) or public.has_brand_role(brand_id, array['owner','admin']));
drop policy if exists "Brand admins manage memberships" on public.brand_members;
create policy "Brand admins manage memberships" on public.brand_members
for all to authenticated using (public.has_brand_role(brand_id, array['owner','admin'])) with check (public.has_brand_role(brand_id, array['owner','admin']));

-- Catalogues are public for active brands; writes are limited to brand managers/editors and platform admins.
drop policy if exists "Public reads active brand categories" on public.categories;
create policy "Public reads active brand categories" on public.categories
for select to anon, authenticated using (exists (select 1 from public.brands b where b.id = brand_id and b.status = 'active'));
drop policy if exists "Brand teams manage categories" on public.categories;
create policy "Brand teams manage categories" on public.categories
for all to authenticated using (public.has_brand_role(brand_id, array['owner','admin','editor'])) with check (public.has_brand_role(brand_id, array['owner','admin','editor']));

drop policy if exists "Public reads active brand services" on public.services;
create policy "Public reads active brand services" on public.services
for select to anon, authenticated using (exists (select 1 from public.brands b where b.id = brand_id and b.status = 'active'));
drop policy if exists "Brand teams manage services" on public.services;
create policy "Brand teams manage services" on public.services
for all to authenticated
using (public.has_brand_role(brand_id, array['owner','admin','editor']))
with check (
  public.has_brand_role(brand_id, array['owner','admin','editor'])
  and exists (select 1 from public.categories c where c.id = category_id and c.brand_id = brand_id)
);

-- Public can create a booking only for an active brand and a service belonging to that same brand.
drop policy if exists "Public submits bookings for active brands" on public.bookings;
create policy "Public submits bookings for active brands" on public.bookings
for insert to anon, authenticated with check (
  exists (select 1 from public.brands b where b.id = brand_id and b.status = 'active')
  and (service_id is null or exists (
    select 1 from public.services s where s.id = service_id and s.brand_id = brand_id
  ))
);
drop policy if exists "Brand teams read bookings" on public.bookings;
create policy "Brand teams read bookings" on public.bookings
for select to authenticated using (public.has_brand_role(brand_id, array['owner','admin','editor','viewer']));
drop policy if exists "Brand managers update bookings" on public.bookings;
create policy "Brand managers update bookings" on public.bookings
for update to authenticated using (public.has_brand_role(brand_id, array['owner','admin','editor'])) with check (public.has_brand_role(brand_id, array['owner','admin','editor']));
drop policy if exists "Platform admins delete bookings" on public.bookings;
create policy "Platform admins delete bookings" on public.bookings
for delete to authenticated using (public.is_platform_admin());

-- Keep updated_at current for brand edits.
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists brands_set_updated_at on public.brands;
create trigger brands_set_updated_at before update on public.brands
for each row execute function public.set_updated_at();

-- IMPORTANT: after creating your first Auth user, promote it using the SQL snippet in
-- MULTIBRAND_SETUP_AR.md. Never place a Supabase service-role key in browser code.
