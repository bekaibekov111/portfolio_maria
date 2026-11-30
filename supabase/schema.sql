-- SQL schema for portfolio_maria (Supabase)
create table if not exists public.portfolio_settings (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz default now()
);

create table if not exists public.booking_requests (
  id text primary key,
  name text not null,
  contact text not null,
  format text default '',
  shoot_date text default '',
  message text default '',
  created_at_label text default '',
  created_at timestamptz default now()
);
