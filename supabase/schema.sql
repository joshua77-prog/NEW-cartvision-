-- Supabase schema for CartVision AI
-- Tables: products, scans, carts, cart_items, bills
-- UUID generation uses gen_random_uuid(); enable pgcrypto if needed.

-- Extensions
create extension if not exists pgcrypto;

-- 1) products
create table if not exists public.products (
  product_id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text,
  price_per_kg numeric(12,2) not null default 0,
  stock integer not null default 0,
  image_url text,
  created_at timestamp with time zone not null default now()
);

-- 2) carts
create table if not exists public.carts (
  cart_id uuid primary key default gen_random_uuid(),
  customer_id uuid,
  created_at timestamp with time zone not null default now(),
  closed boolean not null default false
);

-- 3) scans
create table if not exists public.scans (
  scan_id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(cart_id) on delete cascade,
  product_id uuid not null references public.products(product_id) on delete restrict,
  confidence double precision,
  timestamp timestamp with time zone not null default now()
);

-- 4) cart_items
create table if not exists public.cart_items (
  cart_item_id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(cart_id) on delete cascade,
  product_id uuid not null references public.products(product_id) on delete restrict,
  quantity integer not null default 1,
  price numeric(12,2) not null default 0,
  added_at timestamp with time zone not null default now()
);

-- 5) bills
create table if not exists public.bills (
  bill_id uuid primary key default gen_random_uuid(),
  customer_id uuid,
  cart_id uuid not null references public.carts(cart_id) on delete set null,
  total_amount numeric(12,2) not null default 0,
  payment_status text not null default 'paid',
  created_at timestamp with time zone not null default now()
);

-- Helpful indexes
create index if not exists idx_cart_items_cart on public.cart_items(cart_id);
create index if not exists idx_scans_cart on public.scans(cart_id);
create index if not exists idx_scans_product on public.scans(product_id);

-- Basic RLS policies
alter table public.products enable row level security;
alter table public.carts enable row level security;
alter table public.scans enable row level security;
alter table public.cart_items enable row level security;
alter table public.bills enable row level security;

-- Allow read for anon, write for service role (simplified). Adjust to your needs.
-- Products
drop policy if exists products_read on public.products;
create policy products_read on public.products
  for select using (true);

-- Carts
drop policy if exists carts_read on public.carts;
create policy carts_read on public.carts
  for select using (true);
drop policy if exists carts_write on public.carts;
create policy carts_write on public.carts
  for insert with check (true);
drop policy if exists carts_update on public.carts;
create policy carts_update on public.carts
  for update using (true) with check (true);

-- Scans
drop policy if exists scans_read on public.scans;
create policy scans_read on public.scans
  for select using (true);
drop policy if exists scans_write on public.scans;
create policy scans_write on public.scans
  for insert with check (true);

-- Cart items
drop policy if exists cart_items_read on public.cart_items;
create policy cart_items_read on public.cart_items
  for select using (true);
drop policy if exists cart_items_write on public.cart_items;
create policy cart_items_write on public.cart_items
  for insert with check (true);
drop policy if exists cart_items_update on public.cart_items;
create policy cart_items_update on public.cart_items
  for update using (true) with check (true);

-- Bills
drop policy if exists bills_read on public.bills;
create policy bills_read on public.bills
  for select using (true);
drop policy if exists bills_write on public.bills;
create policy bills_write on public.bills
  for insert with check (true);

-- NOTE: For production, tighten RLS to user-context aware rules.
