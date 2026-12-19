-- ============================================================
-- CALI ERP — Fase 2
-- Clientes e segmentação (MOD-12).
-- Criada antes do financeiro e das vendas, que referenciam
-- `customers`.
-- ============================================================

create type public.customer_type as enum ('person', 'company');

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  code varchar(30) not null unique,
  type public.customer_type not null default 'person',
  name varchar(200) not null,
  trade_name varchar(200),
  document varchar(20) unique,
  email varchar(150),
  phone varchar(20),
  mobile varchar(20),
  birth_date date,
  zip_code varchar(10),
  street varchar(200),
  street_number varchar(20),
  complement varchar(100),
  district varchar(100),
  city varchar(100),
  state varchar(2),
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index customers_name_idx on public.customers (name);
create index customers_is_active_idx on public.customers (is_active);

create table public.customer_segments (
  id uuid primary key default gen_random_uuid(),
  name varchar(120) not null,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customer_segment_members (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null
    references public.customers (id) on delete cascade,
  segment_id uuid not null
    references public.customer_segments (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (customer_id, segment_id)
);

create index customer_segment_members_customer_id_idx
  on public.customer_segment_members (customer_id);
create index customer_segment_members_segment_id_idx
  on public.customer_segment_members (segment_id);

create table public.customer_notes (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null
    references public.customers (id) on delete cascade,
  note text not null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index customer_notes_customer_id_idx
  on public.customer_notes (customer_id);

create trigger customers_set_updated_at
before update on public.customers
for each row execute function public.set_updated_at();

create trigger customer_segments_set_updated_at
before update on public.customer_segments
for each row execute function public.set_updated_at();
