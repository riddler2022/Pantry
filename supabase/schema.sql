-- Pantry — Supabase schema (Phase 1)
-- Run this in the Supabase SQL editor after creating a project.
--
-- NOTE (MVP): the app has no user accounts — households are joined with a
-- short code. These policies intentionally allow anonymous access scoped to
-- the connected project keys. Tighten before making a project public.
--
-- If you created the tables before the 'on_hold' status existed, migrate with:
--   alter table items drop constraint items_status_check;
--   alter table items add constraint items_status_check
--     check (status in ('in_stock', 'low', 'out', 'to_buy', 'on_hold'));

create table if not exists households (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  created_at timestamptz not null default now()
);

create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households (id) on delete cascade,
  name text not null,
  category text not null default 'Other',
  quantity integer not null default 1,
  unit text,
  status text not null default 'in_stock'
    check (status in ('in_stock', 'low', 'out', 'to_buy', 'on_hold')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists items_household_idx on items (household_id);

create table if not exists custom_categories (
  household_id uuid not null references households (id) on delete cascade,
  name text not null,
  emoji text not null default '📦',
  created_at timestamptz not null default now(),
  primary key (household_id, name)
);

create table if not exists hidden_categories (
  household_id uuid not null references households (id) on delete cascade,
  category_id text not null,
  primary key (household_id, category_id)
);

alter table households enable row level security;
alter table items enable row level security;
alter table custom_categories enable row level security;
alter table hidden_categories enable row level security;

create policy "anon full access households"
  on households for all to anon using (true) with check (true);

create policy "anon full access items"
  on items for all to anon using (true) with check (true);

create policy "anon full access custom_categories"
  on custom_categories for all to anon using (true) with check (true);

create policy "anon full access hidden_categories"
  on hidden_categories for all to anon using (true) with check (true);
