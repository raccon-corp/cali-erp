-- ============================================================
-- CALI ERP — Fase 2
-- PDV, vendas, caixa e devoluções (MOD-06).
-- ============================================================

-- Novas origens de movimentação de estoque.
alter type public.movement_origin add value if not exists 'sale';
alter type public.movement_origin add value if not exists 'sale_return';

create type public.sale_status as enum (
  'draft',
  'confirmed',
  'cancelled',
  'returned',
  'partially_returned'
);

create type public.sale_item_type as enum ('variant', 'kit');

create type public.cash_session_status as enum ('open', 'closed');

create type public.cash_movement_type as enum (
  'opening',
  'sale',
  'sale_return',
  'cash_in',
  'cash_out',
  'closing',
  'adjustment'
);

create type public.sale_return_status as enum ('confirmed', 'cancelled');

-- ------------------------------------------------------------
-- Caixa
-- ------------------------------------------------------------

create table public.cash_sessions (
  id uuid primary key default gen_random_uuid(),
  code varchar(30) not null unique,
  location_id uuid references public.stock_locations (id) on delete set null,
  account_id uuid references public.financial_accounts (id) on delete set null,
  opened_by uuid references auth.users (id) on delete set null,
  opened_at timestamptz not null default now(),
  opening_amount numeric(15, 2) not null default 0,
  expected_amount numeric(15, 2) not null default 0,
  closing_amount numeric(15, 2) not null default 0,
  difference numeric(15, 2) not null default 0,
  status public.cash_session_status not null default 'open',
  closed_at timestamptz,
  closed_by uuid references auth.users (id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index cash_sessions_status_idx on public.cash_sessions (status);

create table public.cash_session_movements (
  id uuid primary key default gen_random_uuid(),
  cash_session_id uuid not null
    references public.cash_sessions (id) on delete cascade,
  type public.cash_movement_type not null,
  amount numeric(15, 2) not null,
  description text,
  sale_id uuid,
  payment_method_id uuid references public.payment_methods (id) on delete set null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index cash_session_movements_session_idx
  on public.cash_session_movements (cash_session_id);

-- ------------------------------------------------------------
-- Vendas
-- ------------------------------------------------------------

create table public.sales (
  id uuid primary key default gen_random_uuid(),
  code varchar(30) not null unique,
  status public.sale_status not null default 'draft',
  cash_session_id uuid references public.cash_sessions (id) on delete set null,
  location_id uuid references public.stock_locations (id) on delete set null,
  customer_id uuid references public.customers (id) on delete set null,
  seller_id uuid references auth.users (id) on delete set null,
  sale_date timestamptz not null default now(),
  subtotal numeric(15, 2) not null default 0 check (subtotal >= 0),
  discount_amount numeric(15, 2) not null default 0 check (discount_amount >= 0),
  discount_authorized_by uuid references auth.users (id) on delete set null,
  total numeric(15, 2) not null default 0 check (total >= 0),
  cost_total numeric(15, 2) not null default 0 check (cost_total >= 0),
  gross_profit numeric(15, 2) not null default 0,
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  confirmed_at timestamptz,
  cancelled_at timestamptz,
  cancel_reason text,
  cancelled_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index sales_status_idx on public.sales (status);
create index sales_sale_date_idx on public.sales (sale_date desc);
create index sales_customer_id_idx on public.sales (customer_id);
create index sales_cash_session_id_idx on public.sales (cash_session_id);

create table public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales (id) on delete cascade,
  item_type public.sale_item_type not null default 'variant',
  variant_id uuid references public.product_variants (id) on delete set null,
  kit_id uuid references public.kits (id) on delete set null,
  quantity numeric(15, 3) not null check (quantity > 0),
  unit_price numeric(15, 2) not null default 0,
  discount_amount numeric(15, 2) not null default 0,
  total numeric(15, 2) not null default 0,
  cost_total numeric(15, 2) not null default 0,
  promotion_id uuid references public.promotions (id) on delete set null,
  original_unit_price numeric(15, 2),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index sale_items_sale_id_idx on public.sale_items (sale_id);

create table public.sale_item_components (
  id uuid primary key default gen_random_uuid(),
  sale_item_id uuid not null
    references public.sale_items (id) on delete cascade,
  variant_id uuid not null
    references public.product_variants (id) on delete restrict,
  quantity numeric(15, 3) not null check (quantity > 0),
  unit_cost numeric(15, 2) not null default 0,
  total_cost numeric(15, 2) not null default 0,
  created_at timestamptz not null default now()
);

create index sale_item_components_sale_item_id_idx
  on public.sale_item_components (sale_item_id);

create table public.sale_payments (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales (id) on delete cascade,
  payment_method_id uuid references public.payment_methods (id) on delete set null,
  amount numeric(15, 2) not null check (amount > 0),
  installments int not null default 1 check (installments >= 1),
  fee_percent numeric(7, 3) not null default 0,
  fee_amount numeric(15, 2) not null default 0,
  net_amount numeric(15, 2) not null default 0,
  description varchar(160),
  created_at timestamptz not null default now()
);

create index sale_payments_sale_id_idx on public.sale_payments (sale_id);

-- ------------------------------------------------------------
-- Devoluções
-- ------------------------------------------------------------

create table public.sale_returns (
  id uuid primary key default gen_random_uuid(),
  code varchar(30) not null unique,
  sale_id uuid not null references public.sales (id) on delete restrict,
  status public.sale_return_status not null default 'confirmed',
  returned_at timestamptz not null default now(),
  reason text,
  refund_amount numeric(15, 2) not null default 0 check (refund_amount >= 0),
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index sale_returns_sale_id_idx on public.sale_returns (sale_id);

create table public.sale_return_items (
  id uuid primary key default gen_random_uuid(),
  sale_return_id uuid not null
    references public.sale_returns (id) on delete cascade,
  sale_item_id uuid references public.sale_items (id) on delete set null,
  variant_id uuid not null
    references public.product_variants (id) on delete restrict,
  quantity numeric(15, 3) not null check (quantity > 0),
  unit_price numeric(15, 2) not null default 0,
  refund_amount numeric(15, 2) not null default 0,
  restock boolean not null default true,
  created_at timestamptz not null default now()
);

create index sale_return_items_sale_return_id_idx
  on public.sale_return_items (sale_return_id);

create table public.sale_return_payments (
  id uuid primary key default gen_random_uuid(),
  sale_return_id uuid not null
    references public.sale_returns (id) on delete cascade,
  account_id uuid references public.financial_accounts (id) on delete set null,
  payment_method_id uuid references public.payment_methods (id) on delete set null,
  amount numeric(15, 2) not null check (amount > 0),
  created_at timestamptz not null default now()
);

create index sale_return_payments_sale_return_id_idx
  on public.sale_return_payments (sale_return_id);

create trigger cash_sessions_set_updated_at
before update on public.cash_sessions
for each row execute function public.set_updated_at();

create trigger sales_set_updated_at
before update on public.sales
for each row execute function public.set_updated_at();
