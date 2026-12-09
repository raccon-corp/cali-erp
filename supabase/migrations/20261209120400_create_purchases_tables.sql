-- ============================================================
-- MOD-05 — Compras e fornecedores
-- ============================================================

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  legal_name varchar(200) not null,
  trade_name varchar(200),
  document varchar(20) unique,
  email varchar(150),
  phone varchar(20),
  contact_name varchar(120),
  zip_code varchar(10),
  street varchar(200),
  street_number varchar(20),
  complement varchar(100),
  district varchar(100),
  city varchar(100),
  state varchar(2),
  payment_terms_days int not null default 0,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_suppliers (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null
    references public.product_variants (id) on delete cascade,
  supplier_id uuid not null
    references public.suppliers (id) on delete cascade,
  supplier_sku varchar(60),
  last_cost numeric(15, 2) check (last_cost >= 0),
  lead_time_days int,
  is_preferred boolean not null default false,
  created_at timestamptz not null default now(),
  unique (variant_id, supplier_id)
);

create index product_suppliers_supplier_id_idx
  on public.product_suppliers (supplier_id);

create table public.purchase_orders (
  id uuid primary key default gen_random_uuid(),
  code varchar(30) not null unique,
  supplier_id uuid not null
    references public.suppliers (id) on delete restrict,
  status public.purchase_status not null default 'draft',
  order_date date not null default current_date,
  expected_date date,
  payment_terms varchar(120),
  subtotal numeric(15, 2) not null default 0 check (subtotal >= 0),
  discount_amount numeric(15, 2) not null default 0
    check (discount_amount >= 0),
  freight_amount numeric(15, 2) not null default 0
    check (freight_amount >= 0),
  other_costs numeric(15, 2) not null default 0 check (other_costs >= 0),
  total numeric(15, 2) not null default 0 check (total >= 0),
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  approved_by uuid references auth.users (id) on delete set null,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index purchase_orders_supplier_id_idx
  on public.purchase_orders (supplier_id);
create index purchase_orders_created_by_idx
  on public.purchase_orders (created_by);
create index purchase_orders_approved_by_idx
  on public.purchase_orders (approved_by);

create table public.purchase_order_items (
  id uuid primary key default gen_random_uuid(),
  purchase_order_id uuid not null
    references public.purchase_orders (id) on delete cascade,
  variant_id uuid not null
    references public.product_variants (id) on delete restrict,
  quantity numeric(15, 3) not null check (quantity > 0),
  unit_cost numeric(15, 2) not null check (unit_cost >= 0),
  discount_amount numeric(15, 2) not null default 0
    check (discount_amount >= 0),
  total numeric(15, 2) not null check (total >= 0),
  received_quantity numeric(15, 3) not null default 0
    check (received_quantity >= 0),
  unique (purchase_order_id, variant_id)
);

create index purchase_order_items_variant_id_idx
  on public.purchase_order_items (variant_id);

create table public.purchase_receipts (
  id uuid primary key default gen_random_uuid(),
  code varchar(30) not null unique,
  purchase_order_id uuid not null
    references public.purchase_orders (id) on delete restrict,
  received_at timestamptz not null default now(),
  received_by uuid references auth.users (id) on delete set null,
  invoice_number varchar(40),
  invoice_date date,
  total numeric(15, 2) not null default 0 check (total >= 0),
  notes text,
  created_at timestamptz not null default now()
);

create index purchase_receipts_purchase_order_id_idx
  on public.purchase_receipts (purchase_order_id);
create index purchase_receipts_received_by_idx
  on public.purchase_receipts (received_by);

create table public.purchase_receipt_items (
  id uuid primary key default gen_random_uuid(),
  receipt_id uuid not null
    references public.purchase_receipts (id) on delete cascade,
  order_item_id uuid not null
    references public.purchase_order_items (id) on delete restrict,
  variant_id uuid not null
    references public.product_variants (id) on delete restrict,
  quantity numeric(15, 3) not null check (quantity > 0),
  unit_cost numeric(15, 2) not null check (unit_cost >= 0),
  total numeric(15, 2) not null check (total >= 0)
);

create index purchase_receipt_items_order_item_id_idx
  on public.purchase_receipt_items (order_item_id);
create index purchase_receipt_items_variant_id_idx
  on public.purchase_receipt_items (variant_id);

-- Resolve a dependência circular entre estoque e compras.
alter table public.stock_movements
  add constraint stock_movements_purchase_receipt_id_fkey
  foreign key (purchase_receipt_id)
  references public.purchase_receipts (id)
  on delete restrict;

create trigger suppliers_set_updated_at
before update on public.suppliers
for each row execute function public.set_updated_at();

create trigger purchase_orders_set_updated_at
before update on public.purchase_orders
for each row execute function public.set_updated_at();
