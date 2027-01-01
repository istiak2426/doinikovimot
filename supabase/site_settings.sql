-- One-time setup for the drag-and-drop front-page builder.
-- Run this in Supabase Dashboard -> SQL Editor, then section order saved
-- from /bn/admin applies to all visitors (instead of localStorage only).

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "site_settings public read" on public.site_settings;
create policy "site_settings public read"
  on public.site_settings for select
  using (true);

drop policy if exists "site_settings authenticated write" on public.site_settings;
create policy "site_settings authenticated write"
  on public.site_settings for all
  to authenticated
  using (true)
  with check (true);
