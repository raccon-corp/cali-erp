-- ============================================================
-- CALI ERP — Fase 2
-- Configurações da empresa, sequências, auditoria e extensão das
-- formas de pagamento (MOD-14, MOD-15).
-- ============================================================

-- ------------------------------------------------------------
-- Empresa
-- ------------------------------------------------------------

create table public.company_settings (
  id boolean primary key default true check (id),
  legal_name varchar(200),
  trade_name varchar(200),
  document varchar(20),
  state_registration varchar(20),
  municipal_registration varchar(20),
  email varchar(150),
  phone varchar(20),
  zip_code varchar(10),
  street varchar(200),
  street_number varchar(20),
  complement varchar(100),
  district varchar(100),
  city varchar(100),
  state varchar(2),
  logo_url text,
  interest_percent_month numeric(7, 3) not null default 0,
  fine_percent numeric(7, 3) not null default 0,
  grace_days int not null default 0,
  default_discount_limit_percent numeric(7, 3) not null default 0,
  fiscal_regime varchar(40),
  fiscal_environment varchar(20),
  nfe_series varchar(10),
  nfce_series varchar(10),
  fiscal_provider varchar(80),
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.company_settings (id) values (true) on conflict (id) do nothing;

create trigger company_settings_set_updated_at
before update on public.company_settings
for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- Sequências de documentos
-- ------------------------------------------------------------

create table public.number_sequences (
  id uuid primary key default gen_random_uuid(),
  entity varchar(40) not null unique,
  prefix varchar(10) not null default '',
  current_value bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger number_sequences_set_updated_at
before update on public.number_sequences
for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- Auditoria (MOD-14)
-- ------------------------------------------------------------

create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  action varchar(120) not null,
  module varchar(60) not null,
  entity varchar(60) not null,
  entity_id uuid,
  description text,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create index activity_logs_created_at_idx
  on public.activity_logs (created_at desc);
create index activity_logs_module_entity_idx
  on public.activity_logs (module, entity);

-- ------------------------------------------------------------
-- Formas de pagamento: tipo e faixas de taxa por parcela
-- ------------------------------------------------------------

create type public.payment_method_kind as enum (
  'cash',
  'pix',
  'debit',
  'credit',
  'transfer',
  'other'
);

alter table public.payment_methods
  add column kind public.payment_method_kind not null default 'other';

create table public.payment_method_fee_tiers (
  id uuid primary key default gen_random_uuid(),
  payment_method_id uuid not null
    references public.payment_methods (id) on delete cascade,
  min_installments int not null default 1 check (min_installments >= 1),
  max_installments int check (max_installments >= 1),
  fee_percent numeric(7, 3) not null default 0 check (fee_percent >= 0),
  created_at timestamptz not null default now()
);

create index payment_method_fee_tiers_payment_method_id_idx
  on public.payment_method_fee_tiers (payment_method_id);
