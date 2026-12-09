-- ============================================================
-- MOD-02 — Produtos
-- Inclui taxes (MOD-03) porque product_variants.tax_id depende dela.
-- ============================================================

create table public.product_categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.product_categories (id) on delete set null,
  name varchar(120) not null,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index product_categories_parent_id_idx
  on public.product_categories (parent_id);

create table public.taxes (
  id uuid primary key default gen_random_uuid(),
  name varchar(100) not null,
  kind varchar(50),
  rate numeric(7, 3) not null default 0,
  is_percentage boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.product_categories (id) on delete set null,
  code varchar(40) not null unique,
  name varchar(160) not null,
  description text,
  unit varchar(10) not null default 'UN',
  brand varchar(80),
  is_active boolean not null default true,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_category_id_idx on public.products (category_id);
create index products_created_by_idx on public.products (created_by);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku varchar(60) not null unique,
  barcode varchar(60) unique,
  color varchar(40),
  size varchar(40),
  model varchar(40),
  purchase_cost numeric(15, 2) not null default 0
    check (purchase_cost >= 0),
  additional_cost numeric(15, 2) not null default 0
    check (additional_cost >= 0),
  tax_id uuid references public.taxes (id) on delete set null,
  tax_rate numeric(7, 3) not null default 0,
  desired_margin_percent numeric(7, 3) not null default 0,
  markup_percent numeric(7, 3) not null default 0,
  suggested_price numeric(15, 2) not null default 0
    check (suggested_price >= 0),
  sale_price numeric(15, 2) not null default 0
    check (sale_price >= 0),
  min_price numeric(15, 2) not null default 0
    check (min_price >= 0),
  min_stock numeric(15, 3) not null default 0
    check (min_stock >= 0),
  max_stock numeric(15, 3) not null default 0
    check (max_stock >= 0),
  weight_kg numeric(10, 3) check (weight_kg >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index product_variants_product_id_idx
  on public.product_variants (product_id);
create index product_variants_tax_id_idx
  on public.product_variants (tax_id);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  variant_id uuid references public.product_variants (id) on delete cascade,
  storage_path text not null,
  url text,
  is_primary boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index product_images_product_id_idx
  on public.product_images (product_id);
create index product_images_variant_id_idx
  on public.product_images (variant_id);

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create trigger product_variants_set_updated_at
before update on public.product_variants
for each row execute function public.set_updated_at();
