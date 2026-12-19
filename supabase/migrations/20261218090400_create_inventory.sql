-- ============================================================
-- CALI ERP — Fase 2
-- Inventário (MOD-11).
-- ============================================================

create type public.inventory_count_type as enum ('full', 'partial');

create type public.inventory_count_status as enum (
  'draft',
  'counting',
  'review',
  'approved',
  'cancelled'
);

create table public.inventory_counts (
  id uuid primary key default gen_random_uuid(),
  code varchar(30) not null unique,
  location_id uuid references public.stock_locations (id) on delete set null,
  type public.inventory_count_type not null default 'full',
  status public.inventory_count_status not null default 'draft',
  blind_count boolean not null default false,
  started_at timestamptz,
  completed_at timestamptz,
  approved_at timestamptz,
  approved_by uuid references auth.users (id) on delete set null,
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index inventory_counts_status_idx on public.inventory_counts (status);
create index inventory_counts_location_id_idx
  on public.inventory_counts (location_id);

create table public.inventory_count_items (
  id uuid primary key default gen_random_uuid(),
  count_id uuid not null
    references public.inventory_counts (id) on delete cascade,
  variant_id uuid not null
    references public.product_variants (id) on delete restrict,
  expected_quantity numeric(15, 3) not null default 0,
  counted_quantity numeric(15, 3),
  divergence numeric(15, 3),
  counted_by uuid references auth.users (id) on delete set null,
  counted_at timestamptz,
  notes text,
  unique (count_id, variant_id)
);

create index inventory_count_items_count_id_idx
  on public.inventory_count_items (count_id);

create table public.inventory_count_entries (
  id uuid primary key default gen_random_uuid(),
  count_id uuid not null
    references public.inventory_counts (id) on delete cascade,
  variant_id uuid not null
    references public.product_variants (id) on delete restrict,
  quantity numeric(15, 3) not null,
  counted_by uuid references auth.users (id) on delete set null,
  counted_at timestamptz not null default now(),
  notes text
);

create index inventory_count_entries_count_id_idx
  on public.inventory_count_entries (count_id);

create trigger inventory_counts_set_updated_at
before update on public.inventory_counts
for each row execute function public.set_updated_at();
