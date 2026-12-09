-- ============================================================
-- MOD-03 — Formação de preços
-- taxes é criada na migration de produtos por dependência de product_variants.
-- ============================================================

create table public.price_adjustments (
  id uuid primary key default gen_random_uuid(),
  description varchar(200) not null,
  scope varchar(30) not null default 'selected',
  category_id uuid references public.product_categories (id) on delete set null,
  discount_type public.discount_type not null default 'percentage',
  value numeric(15, 3) not null,
  reason text,
  applied_by uuid not null references auth.users (id) on delete restrict,
  created_at timestamptz not null default now()
);

create index price_adjustments_category_id_idx
  on public.price_adjustments (category_id);
create index price_adjustments_applied_by_idx
  on public.price_adjustments (applied_by);

create table public.price_adjustment_items (
  id uuid primary key default gen_random_uuid(),
  adjustment_id uuid not null
    references public.price_adjustments (id) on delete cascade,
  variant_id uuid not null
    references public.product_variants (id) on delete restrict,
  old_sale_price numeric(15, 2) not null check (old_sale_price >= 0),
  new_sale_price numeric(15, 2) not null check (new_sale_price >= 0),
  old_min_price numeric(15, 2) not null check (old_min_price >= 0),
  new_min_price numeric(15, 2) not null check (new_min_price >= 0),
  unique (adjustment_id, variant_id)
);

create index price_adjustment_items_variant_id_idx
  on public.price_adjustment_items (variant_id);

create table public.product_price_history (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null
    references public.product_variants (id) on delete restrict,
  purchase_cost numeric(15, 2) not null default 0
    check (purchase_cost >= 0),
  additional_cost numeric(15, 2) not null default 0
    check (additional_cost >= 0),
  tax_rate numeric(7, 3) not null default 0,
  margin_percent numeric(7, 3) not null default 0,
  markup_percent numeric(7, 3) not null default 0,
  suggested_price numeric(15, 2) not null default 0
    check (suggested_price >= 0),
  sale_price numeric(15, 2) not null default 0
    check (sale_price >= 0),
  min_price numeric(15, 2) not null default 0
    check (min_price >= 0),
  source varchar(40) not null default 'manual',
  price_adjustment_id uuid
    references public.price_adjustments (id) on delete set null,
  changed_by uuid references auth.users (id) on delete set null,
  effective_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index product_price_history_variant_effective_idx
  on public.product_price_history (variant_id, effective_at);
create index product_price_history_price_adjustment_id_idx
  on public.product_price_history (price_adjustment_id);
create index product_price_history_changed_by_idx
  on public.product_price_history (changed_by);
