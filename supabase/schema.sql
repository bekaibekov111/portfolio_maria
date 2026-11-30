-- SQL schema & Row Level Security (RLS) for portfolio_maria (Supabase)

create table if not exists public.portfolio_settings (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz default now()
);

create table if not exists public.booking_requests (
  id text primary key,
  name text not null check (char_length(name) between 1 and 80),
  contact text not null check (char_length(contact) between 1 and 100),
  format text default '' check (char_length(format) <= 80),
  shoot_date text default '' check (char_length(shoot_date) <= 40),
  message text default '' check (char_length(message) <= 1000),
  created_at_label text default '' check (char_length(created_at_label) <= 60),
  created_at timestamptz default now()
);

-- Enable Row Level Security on all tables
alter table public.portfolio_settings enable row level security;
alter table public.booking_requests enable row level security;

-- Public can only read portfolio settings; writes require service_role (server API)
drop policy if exists "Public read portfolio_settings" on public.portfolio_settings;
create policy "Public read portfolio_settings"
  on public.portfolio_settings
  for select
  to anon, authenticated
  using (true);

-- Booking requests contain customer PII: deny all direct anon/authenticated access.
-- All reads/writes/deletes go exclusively through authenticated Vercel API routes using service_role.
drop policy if exists "Deny public access to booking_requests" on public.booking_requests;
create policy "Deny public access to booking_requests"
  on public.booking_requests
  for all
  to anon, authenticated
  using (false)
  with check (false);
