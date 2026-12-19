-- ============================================================
-- CALI ERP — Fase 2
-- Financeiro: contas, categorias, transações, contas a pagar
-- e contas a receber (MOD-08, MOD-09, MOD-10).
-- ============================================================

-- ------------------------------------------------------------
-- ENUMS
-- ------------------------------------------------------------

create type public.financial_direction as enum ('in', 'out');

create type public.financial_origin as enum (
  'sale',
  'sale_return',
  'purchase',
  'payable',
  'receivable',
  'card_settlement',
  'transfer',
  'withdrawal',
  'manual',
  'adjustment',
  'opening',
  'closing'
);

create type public.financial_account_kind as enum ('cash', 'bank', 'card', 'other');

create type public.financial_category_group as enum (
  'revenue',
  'deduction',
  'cost',
  'expense',
  'other'
);

create type public.financial_status as enum (
  'open',
  'partial',
  'paid',
  'overdue',
  'cancelled'
);

create type public.payable_origin as enum ('purchase', 'manual');

create type public.receivable_origin as enum ('sale', 'manual');

create type public.receivable_kind as enum (
  'cash',
  'pix',
  'debit',
  'credit',
  'transfer',
  'other'
);

-- ------------------------------------------------------------
-- MOD-08 — Fluxo de caixa
-- ------------------------------------------------------------

create table public.financial_accounts (
  id uuid primary key default gen_random_uuid(),
  name varchar(120) not null,
  kind public.financial_account_kind not null default 'other',
  bank varchar(80),
  agency varchar(20),
  account_number varchar(20),
  pix_key varchar(140),
  opening_balance numeric(15, 2) not null default 0,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index financial_accounts_is_active_idx
  on public.financial_accounts (is_active);

create table public.financial_categories (
  id uuid primary key default gen_random_uuid(),
  name varchar(120) not null,
  "group" public.financial_category_group not null default 'other',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.financial_transactions (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null
    references public.financial_accounts (id) on delete restrict,
  direction public.financial_direction not null,
  amount numeric(15, 2) not null check (amount >= 0),
  settled_at timestamptz not null default now(),
  competence_date date,
  category_id uuid references public.financial_categories (id) on delete set null,
  description text,
  origin public.financial_origin not null default 'manual',
  origin_id uuid,
  related_transaction_id uuid references public.financial_transactions (id) on delete set null,
  transfer_group_id uuid,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index financial_transactions_account_id_idx
  on public.financial_transactions (account_id);
create index financial_transactions_settled_at_idx
  on public.financial_transactions (settled_at desc);
create index financial_transactions_origin_idx
  on public.financial_transactions (origin, origin_id);

create trigger financial_accounts_set_updated_at
before update on public.financial_accounts
for each row execute function public.set_updated_at();

create trigger financial_categories_set_updated_at
before update on public.financial_categories
for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- MOD-09 — Contas a pagar
-- ------------------------------------------------------------

create table public.payables (
  id uuid primary key default gen_random_uuid(),
  code varchar(30) not null unique,
  supplier_id uuid references public.suppliers (id) on delete set null,
  category_id uuid references public.financial_categories (id) on delete set null,
  origin public.payable_origin not null default 'manual',
  origin_id uuid,
  description text,
  document_date date,
  competence_date date,
  total_amount numeric(15, 2) not null check (total_amount >= 0),
  paid_amount numeric(15, 2) not null default 0 check (paid_amount >= 0),
  status public.financial_status not null default 'open',
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  cancelled_at timestamptz
);

create index payables_supplier_id_idx on public.payables (supplier_id);
create index payables_status_idx on public.payables (status);

create table public.payable_installments (
  id uuid primary key default gen_random_uuid(),
  payable_id uuid not null
    references public.payables (id) on delete cascade,
  number int not null,
  due_date date not null,
  amount numeric(15, 2) not null check (amount >= 0),
  paid_amount numeric(15, 2) not null default 0 check (paid_amount >= 0),
  status public.financial_status not null default 'open',
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index payable_installments_payable_id_idx
  on public.payable_installments (payable_id);
create index payable_installments_due_date_idx
  on public.payable_installments (due_date);

create table public.payable_payments (
  id uuid primary key default gen_random_uuid(),
  payable_id uuid not null
    references public.payables (id) on delete restrict,
  installment_id uuid
    references public.payable_installments (id) on delete restrict,
  account_id uuid references public.financial_accounts (id) on delete set null,
  amount numeric(15, 2) not null check (amount > 0),
  interest_amount numeric(15, 2) not null default 0,
  fine_amount numeric(15, 2) not null default 0,
  discount_amount numeric(15, 2) not null default 0,
  paid_at timestamptz not null default now(),
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index payable_payments_payable_id_idx
  on public.payable_payments (payable_id);

create trigger payables_set_updated_at
before update on public.payables
for each row execute function public.set_updated_at();

create trigger payable_installments_set_updated_at
before update on public.payable_installments
for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- MOD-10 — Contas a receber
-- ------------------------------------------------------------

create table public.receivables (
  id uuid primary key default gen_random_uuid(),
  code varchar(30) not null unique,
  customer_id uuid references public.customers (id) on delete set null,
  category_id uuid references public.financial_categories (id) on delete set null,
  origin public.receivable_origin not null default 'manual',
  origin_id uuid,
  description text,
  document_date date,
  competence_date date,
  total_amount numeric(15, 2) not null check (total_amount >= 0),
  paid_amount numeric(15, 2) not null default 0 check (paid_amount >= 0),
  status public.financial_status not null default 'open',
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  cancelled_at timestamptz
);

create index receivables_customer_id_idx on public.receivables (customer_id);
create index receivables_status_idx on public.receivables (status);

create table public.receivable_installments (
  id uuid primary key default gen_random_uuid(),
  receivable_id uuid not null
    references public.receivables (id) on delete cascade,
  number int not null,
  kind public.receivable_kind not null default 'other',
  due_date date not null,
  expected_settlement_date date,
  amount numeric(15, 2) not null check (amount >= 0),
  paid_amount numeric(15, 2) not null default 0 check (paid_amount >= 0),
  fee_percent numeric(7, 3) not null default 0,
  fee_amount numeric(15, 2) not null default 0,
  net_amount numeric(15, 2) not null default 0,
  status public.financial_status not null default 'open',
  paid_at timestamptz,
  settled_at timestamptz,
  settlement_account_id uuid references public.financial_accounts (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index receivable_installments_receivable_id_idx
  on public.receivable_installments (receivable_id);
create index receivable_installments_due_date_idx
  on public.receivable_installments (due_date);

create table public.receivable_payments (
  id uuid primary key default gen_random_uuid(),
  receivable_id uuid not null
    references public.receivables (id) on delete restrict,
  installment_id uuid
    references public.receivable_installments (id) on delete restrict,
  account_id uuid references public.financial_accounts (id) on delete set null,
  amount numeric(15, 2) not null check (amount > 0),
  interest_amount numeric(15, 2) not null default 0,
  fine_amount numeric(15, 2) not null default 0,
  discount_amount numeric(15, 2) not null default 0,
  received_at timestamptz not null default now(),
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index receivable_payments_receivable_id_idx
  on public.receivable_payments (receivable_id);

create table public.receivable_settlements (
  id uuid primary key default gen_random_uuid(),
  installment_id uuid not null
    references public.receivable_installments (id) on delete restrict,
  account_id uuid not null
    references public.financial_accounts (id) on delete restrict,
  amount numeric(15, 2) not null check (amount > 0),
  settled_at timestamptz not null default now(),
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index receivable_settlements_installment_id_idx
  on public.receivable_settlements (installment_id);

create trigger receivables_set_updated_at
before update on public.receivables
for each row execute function public.set_updated_at();

create trigger receivable_installments_set_updated_at
before update on public.receivable_installments
for each row execute function public.set_updated_at();
