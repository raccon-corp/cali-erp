-- ============================================================
-- MOD-04 — Controle de estoque
-- stock_movements.purchase_receipt_id recebe a FK na migration de compras
-- para resolver a dependência circular.
-- ============================================================

create table public.stock_locations (
  id uuid primary key default gen_random_uuid(),
  name varchar(120) not null,
  kind varchar(30) not null default 'store',
  address text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.stock_items (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null
    references public.product_variants (id) on delete restrict,
  location_id uuid not null
    references public.stock_locations (id) on delete restrict,
  quantity numeric(15, 3) not null default 0,
  reserved_quantity numeric(15, 3) not null default 0
    check (reserved_quantity >= 0),
  average_cost numeric(15, 2) not null default 0
    check (average_cost >= 0),
  total_value numeric(15, 2) not null default 0
    check (total_value >= 0),
  min_quantity numeric(15, 3) check (min_quantity >= 0),
  max_quantity numeric(15, 3) check (max_quantity >= 0),
  updated_at timestamptz not null default now(),
  unique (variant_id, location_id)
);

create index stock_items_location_id_idx on public.stock_items (location_id);

create table public.stock_reservations (
  id uuid primary key default gen_random_uuid(),
  stock_item_id uuid not null
    references public.stock_items (id) on delete cascade,
  quantity numeric(15, 3) not null check (quantity > 0),
  status public.stock_reservation_status not null default 'active',
  origin varchar(30) not null default 'manual',
  origin_id uuid,
  expires_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index stock_reservations_stock_item_id_idx
  on public.stock_reservations (stock_item_id);
create index stock_reservations_created_by_idx
  on public.stock_reservations (created_by);

create table public.stock_transfers (
  id uuid primary key default gen_random_uuid(),
  code varchar(30) not null unique,
  from_location_id uuid not null
    references public.stock_locations (id) on delete restrict,
  to_location_id uuid not null
    references public.stock_locations (id) on delete restrict,
  status public.transfer_status not null default 'draft',
  requested_by uuid references auth.users (id) on delete set null,
  completed_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

create index stock_transfers_from_location_id_idx
  on public.stock_transfers (from_location_id);
create index stock_transfers_to_location_id_idx
  on public.stock_transfers (to_location_id);
create index stock_transfers_requested_by_idx
  on public.stock_transfers (requested_by);

create table public.stock_transfer_items (
  id uuid primary key default gen_random_uuid(),
  transfer_id uuid not null
    references public.stock_transfers (id) on delete cascade,
  variant_id uuid not null
    references public.product_variants (id) on delete restrict,
  quantity numeric(15, 3) not null check (quantity > 0),
  unit_cost numeric(15, 2) not null default 0 check (unit_cost >= 0),
  total_cost numeric(15, 2) not null default 0 check (total_cost >= 0),
  unique (transfer_id, variant_id)
);

create index stock_transfer_items_variant_id_idx
  on public.stock_transfer_items (variant_id);

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null
    references public.product_variants (id) on delete restrict,
  location_id uuid not null
    references public.stock_locations (id) on delete restrict,
  type public.stock_movement_type not null,
  quantity numeric(15, 3) not null check (quantity > 0),
  unit_cost numeric(15, 2) not null default 0 check (unit_cost >= 0),
  total_cost numeric(15, 2) not null default 0 check (total_cost >= 0),
  balance_quantity numeric(15, 3),
  balance_average_cost numeric(15, 2),
  movement_date timestamptz not null default now(),
  origin public.movement_origin not null default 'manual',
  origin_id uuid,
  purchase_receipt_id uuid,
  stock_transfer_id uuid
    references public.stock_transfers (id) on delete restrict,
  related_movement_id uuid
    references public.stock_movements (id) on delete set null,
  reason text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index stock_movements_variant_date_idx
  on public.stock_movements (variant_id, movement_date);
create index stock_movements_origin_idx
  on public.stock_movements (origin, origin_id);
create index stock_movements_location_id_idx
  on public.stock_movements (location_id);
create index stock_movements_purchase_receipt_id_idx
  on public.stock_movements (purchase_receipt_id);
create index stock_movements_stock_transfer_id_idx
  on public.stock_movements (stock_transfer_id);
create index stock_movements_related_movement_id_idx
  on public.stock_movements (related_movement_id);
create index stock_movements_created_by_idx
  on public.stock_movements (created_by);

create trigger stock_items_set_updated_at
before update on public.stock_items
for each row execute function public.set_updated_at();
