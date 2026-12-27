-- Run this in Supabase SQL Editor to enable FIZZCRAFT backend tables.

create table if not exists public.orders (
  id uuid default gen_random_uuid() primary key,
  order_ref text not null,
  customer_name text,
  customer_email text,
  items jsonb not null,
  subtotal integer not null,
  discount integer not null default 0,
  shipping integer not null default 0,
  total integer not null,
  promo_code text,
  payment_method text not null default 'demo',
  payment_id text,
  created_at timestamptz default now()
);

create table if not exists public.contact_messages (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid default gen_random_uuid() primary key,
  email text not null unique,
  created_at timestamptz default now()
);

alter table public.orders enable row level security;
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;

create policy "Allow public insert orders"
  on public.orders for insert
  to anon with check (true);

create policy "Allow public insert contact messages"
  on public.contact_messages for insert
  to anon with check (true);

create policy "Allow public insert newsletter"
  on public.newsletter_subscribers for insert
  to anon with check (true);
