-- Editable content and visibility settings for each public brand storefront.
alter table public.brands
  add column if not exists page_content jsonb not null default '{}'::jsonb;
