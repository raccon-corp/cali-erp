-- ============================================================
-- CALI ERP — Fase 2
-- Kits e promoções (MOD-07).
-- Criada antes das vendas, que referenciam `kits` e `promotions`.
-- ============================================================

create type public.promotion_kind as enum ('quantity_discount', 'combo', 'buy_x_get_y');

create type public.promotion_target_type as enum ('variant', 'kit', 'category');

create type public.promotion_item_role as enum ('required', 'reward');

create table public.kits (
  id uuid primary key default gen_random_uuid(),
  code varchar(30) not null unique,
  name varchar(160) not null,
  description text,
  sale_price numeric(15, 2) not null default 0 check (sale_price >= 0),
  min_price numeric(15, 2) not null default 0 check (min_price >= 0),
  desired_margin_percent numeric(7, 3) not null default 0,
  markup_percent numeric(7, 3) not null default 0,
  pricing_mode public.pricing_mode not null default 'margin',
  total_cost numeric(15, 2) not null default 0 check (total_cost >= 0),
  is_active boolean not null default true,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.kit_items (
  id uuid primary key default gen_random_uuid(),
  kit_id uuid not null references public.kits (id) on delete cascade,
  variant_id uuid not null
    references public.product_variants (id) on delete restrict,
  quantity numeric(15, 3) not null check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (kit_id, variant_id)
);

create index kit_items_variant_id_idx on public.kit_items (variant_id);

create table public.kit_price_history (
  id uuid primary key default gen_random_uuid(),
  kit_id uuid not null references public.kits (id) on delete cascade,
  sale_price numeric(15, 2) not null default 0,
  min_price numeric(15, 2) not null default 0,
  total_cost numeric(15, 2) not null default 0,
  margin_percent numeric(7, 3) not null default 0,
  markup_percent numeric(7, 3) not null default 0,
  changed_by uuid references auth.users (id) on delete set null,
  effective_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index kit_price_history_kit_id_idx
  on public.kit_price_history (kit_id, effective_at);

create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  code varchar(30) not null unique,
  name varchar(160) not null,
  description text,
  kind public.promotion_kind not null default 'quantity_discount',
  discount_type public.discount_type not null default 'percentage',
  value numeric(15, 3) not null check (value >= 0),
  min_quantity int not null default 1 check (min_quantity >= 1),
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  priority int not null default 0,
  max_uses int,
  max_uses_per_customer int,
  stackable boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index promotions_is_active_idx on public.promotions (is_active);

create table public.promotion_targets (
  id uuid primary key default gen_random_uuid(),
  promotion_id uuid not null
    references public.promotions (id) on delete cascade,
  target_type public.promotion_target_type not null,
  target_id uuid not null,
  created_at timestamptz not null default now()
);

create index promotion_targets_promotion_id_idx
  on public.promotion_targets (promotion_id);

create table public.promotion_items (
  id uuid primary key default gen_random_uuid(),
  promotion_id uuid not null
    references public.promotions (id) on delete cascade,
  role public.promotion_item_role not null default 'required',
  variant_id uuid references public.product_variants (id) on delete restrict,
  kit_id uuid references public.kits (id) on delete restrict,
  quantity numeric(15, 3) not null default 1 check (quantity > 0),
  created_at timestamptz not null default now()
);

create index promotion_items_promotion_id_idx
  on public.promotion_items (promotion_id);

create table public.promotion_usage (
  id uuid primary key default gen_random_uuid(),
  promotion_id uuid not null
    references public.promotions (id) on delete restrict,
  sale_id uuid,
  customer_id uuid references public.customers (id) on delete set null,
  applied_amount numeric(15, 2) not null default 0,
  created_at timestamptz not null default now()
);

create index promotion_usage_promotion_id_idx
  on public.promotion_usage (promotion_id);

create trigger kits_set_updated_at
before update on public.kits
for each row execute function public.set_updated_at();

create trigger promotions_set_updated_at
before update on public.promotions
for each row execute function public.set_updated_at();
