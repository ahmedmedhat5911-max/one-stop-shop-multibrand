-- Service availability is separate from visibility:
-- hidden items are removed from the storefront; reserved/unavailable items remain visible but cannot be booked.
alter table public.services
  add column if not exists availability_status text not null default 'available';

alter table public.services
  drop constraint if exists services_availability_status_check;

alter table public.services
  add constraint services_availability_status_check
  check (availability_status in ('available', 'temporarily_unavailable', 'reserved'));
