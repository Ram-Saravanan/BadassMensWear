-- BadAss store backend foundation: authenticated profiles, catalog, orders and settings.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  role text not null default 'customer' check (role in ('customer', 'admin', 'staff')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('admin', 'staff')
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
  )
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  name text not null,
  category text not null default '',
  collection text not null default '',
  price numeric(12,2) not null check (price >= 0),
  compare_price numeric(12,2) check (compare_price is null or compare_price >= price),
  inventory_count integer not null default 0 check (inventory_count >= 0),
  lifecycle_status text not null default 'Active' check (lifecycle_status in ('Active', 'Draft', 'Archived')),
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_public_listing_idx
  on public.products (category, collection, created_at desc)
  where lifecycle_status = 'Active';

create table if not exists public.orders (
  id text primary key,
  order_number text not null unique,
  customer_id uuid references auth.users(id) on delete set null,
  customer_email text not null default '',
  status text not null default 'Pending',
  currency text not null default 'USD',
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  total numeric(12,2) not null default 0 check (total >= 0),
  items jsonb not null default '[]'::jsonb,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_customer_created_idx on public.orders (customer_id, created_at desc);

create table if not exists public.store_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.store_settings enable row level security;

drop policy if exists "profile self or admin read" on public.profiles;
create policy "profile self or admin read" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "profile self update" on public.profiles;
create policy "profile self update" on public.profiles
  for update to authenticated using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and role = 'customer');
drop policy if exists "admin manages profiles" on public.profiles;
create policy "admin manages profiles" on public.profiles
  for all to authenticated using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "public reads active products" on public.products;
create policy "public reads active products" on public.products
  for select to anon, authenticated using (lifecycle_status = 'Active' or (select public.is_admin()));
drop policy if exists "admin manages products" on public.products;
create policy "admin manages products" on public.products
  for all to authenticated using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "customers read own orders" on public.orders;
create policy "customers read own orders" on public.orders
  for select to authenticated using (customer_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "admin manages orders" on public.orders;
create policy "admin manages orders" on public.orders
  for all to authenticated using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "public reads store settings" on public.store_settings;
create policy "public reads store settings" on public.store_settings
  for select to anon, authenticated using (key in ('storefront_cms', 'announcement_bar'));
drop policy if exists "admin manages store settings" on public.store_settings;
create policy "admin manages store settings" on public.store_settings
  for all to authenticated using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant select on public.products, public.store_settings to anon, authenticated;
grant select on public.orders, public.profiles to authenticated;
grant insert, update, delete on public.products, public.orders, public.store_settings to authenticated;
grant update on public.profiles to authenticated;
