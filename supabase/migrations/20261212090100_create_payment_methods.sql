-- ============================================================
-- MOD-03 — Formação de preços
-- Formas de pagamento e taxas para a simulação (RF-020).
-- Reutilizável no PDV (MOD-06) e em Configurações (MOD-15).
-- ============================================================

create table public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  name varchar(80) not null unique,
  fee_percent numeric(7, 3) not null default 0
    check (fee_percent >= 0 and fee_percent < 100),
  max_installments int not null default 1
    check (max_installments >= 1),
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index payment_methods_is_active_idx
  on public.payment_methods (is_active);

create trigger payment_methods_set_updated_at
before update on public.payment_methods
for each row execute function public.set_updated_at();
