-- ============================================================
-- MOD-03 — Formação de preços
-- Configurações globais de precificação (linha única).
-- ============================================================

create table public.pricing_settings (
  id boolean primary key default true check (id),
  min_margin_percent numeric(7, 3) not null default 0
    check (min_margin_percent >= 0 and min_margin_percent < 100),
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.pricing_settings (id) values (true) on conflict (id) do nothing;

create trigger pricing_settings_set_updated_at
before update on public.pricing_settings
for each row execute function public.set_updated_at();
