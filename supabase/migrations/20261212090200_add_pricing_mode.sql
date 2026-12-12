-- ============================================================
-- MOD-03 — Formação de preços
-- Modo de precificação (margem ou markup) por variação (RN-004).
-- ============================================================

create type public.pricing_mode as enum ('margin', 'markup');

alter table public.product_variants
  add column pricing_mode public.pricing_mode not null default 'margin';

alter table public.product_price_history
  add column pricing_mode public.pricing_mode not null default 'margin';
