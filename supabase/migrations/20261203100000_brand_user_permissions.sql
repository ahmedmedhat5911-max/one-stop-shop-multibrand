-- Granular brand-member access while preserving the platform approval workflow.
-- Safe to run once: adds membership fields, updates permission helpers and narrows
-- booking/change-request access. Catalogue writes remain platform-admin-only;
-- brand members must continue using change_requests for catalogue changes.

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
      and coalesce((bm.permissions ->> permission_key)::boolean, false)
  );
$$;

revoke all on function public.has_brand_permission(uuid, text) from public;
grant execute on function public.has_brand_permission(uuid, text) to authenticated;

-- Suspended memberships must fail every role-based policy check.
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

-- Brand identity changes require the explicit brand.settings permission.
drop policy if exists "Brand managers update their brand" on public.brands;
create policy "Brand managers update their brand" on public.brands
for update to authenticated
using (public.has_brand_permission(id, 'brand.settings'))
with check (public.has_brand_permission(id, 'brand.settings'));

-- IMPORTANT: Do not create member write policies on categories/services.
-- Existing platform-admin-only write policies remain intact so catalogue
-- changes submitted by brand members still require platform approval.

-- Booking visibility and updates follow the explicit permission switches.
drop policy if exists "Brand teams read bookings" on public.bookings;
create policy "Brand teams read bookings" on public.bookings
for select to authenticated
using (public.has_brand_permission(brand_id, 'bookings.view'));

drop policy if exists "Brand managers update bookings" on public.bookings;
create policy "Brand managers update bookings" on public.bookings
for update to authenticated
using (public.has_brand_permission(brand_id, 'bookings.manage'))
with check (public.has_brand_permission(brand_id, 'bookings.manage'));

-- Change requests remain the only route for member catalogue changes.
-- Brand identity requests require brand.settings; catalogue/branch requests
-- require catalog.manage. Only the platform-admin policy can review/update them.
drop policy if exists "Brand members submit change requests" on public.change_requests;
create policy "Brand members submit change requests" on public.change_requests
for insert to authenticated
with check (
  auth.uid() = requested_by
  and status = 'pending'
  and reviewed_by is null
  and reviewed_at is null
  and case
    when target_table = 'brands'
      then public.has_brand_permission(brand_id, 'brand.settings')
    when target_table in ('categories', 'services', 'branches')
      then public.has_brand_permission(brand_id, 'catalog.manage')
    else false
  end
);

-- Users can see their own membership; team managers can see the brand team.
drop policy if exists "Users read own memberships" on public.brand_members;
create policy "Users read own memberships" on public.brand_members
for select to authenticated
using (
  user_id = (select auth.uid())
  or public.is_platform_admin()
  or public.has_brand_permission(brand_id, 'team.manage')
);

comment on column public.brand_members.permissions is
  'Per-brand permission switches: brand.view, brand.settings, catalog.view, catalog.manage, bookings.view, bookings.manage, reports.view, team.manage.';
comment on column public.brand_members.is_active is
  'False disables this user membership for the specific brand without deleting the Auth account.';

-- Aggregate-only reports: users with reports.view can see totals without
-- gaining access to individual customer booking records.
create or replace function public.get_brand_report_summary(target_brand uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  summary jsonb;
begin
  if not public.is_platform_admin() and not exists (
    select 1
    from public.brand_members bm
    where bm.brand_id = target_brand
      and bm.user_id = (select auth.uid())
      and bm.is_active = true
      and coalesce((bm.permissions ->> 'reports.view')::boolean, false)
  ) then
    raise exception 'ليس لديك صلاحية مشاهدة تقارير هذا البراند.';
  end if;

  select jsonb_build_object(
    'bookings_total', (select count(*) from public.bookings where brand_id = target_brand),
    'bookings_pending', (select count(*) from public.bookings where brand_id = target_brand and status = 'pending'),
    'bookings_confirmed', (select count(*) from public.bookings where brand_id = target_brand and status = 'confirmed'),
    'bookings_completed', (select count(*) from public.bookings where brand_id = target_brand and status = 'completed'),
    'bookings_cancelled', (select count(*) from public.bookings where brand_id = target_brand and status = 'cancelled'),
    'categories_total', (select count(*) from public.categories where brand_id = target_brand),
    'services_total', (select count(*) from public.services where brand_id = target_brand)
  ) into summary;

  return summary;
end;
$$;

revoke all on function public.get_brand_report_summary(uuid) from public;
grant execute on function public.get_brand_report_summary(uuid) to authenticated;

-- A request cannot be approved after its submitter is suspended or loses
-- the permission that was required to submit it.
create or replace function public.ensure_active_requester_for_approval()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  required_permission text;
begin
  if old.status = 'pending' and new.status = 'approved' then
    if new.target_table = 'brands' then
      required_permission := 'brand.settings';
    elsif new.target_table in ('categories', 'services', 'branches') then
      required_permission := 'catalog.manage';
    else
      raise exception 'نوع الطلب غير مسموح بالموافقة عليه.';
    end if;

    if not exists (
      select 1
      from public.brand_members bm
      where bm.brand_id = new.brand_id
        and bm.user_id = new.requested_by
        and bm.is_active = true
        and coalesce((bm.permissions ->> required_permission)::boolean, false)
    ) then
      raise exception 'لا يمكن اعتماد الطلب: عضوية صاحبه موقوفة أو لم تعد لديه الصلاحية المطلوبة.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists ensure_active_requester_before_approval on public.change_requests;
create trigger ensure_active_requester_before_approval
before update of status on public.change_requests
for each row
execute function public.ensure_active_requester_for_approval();
