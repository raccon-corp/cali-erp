-- ============================================================
-- MOD-03 — Formação de preços
-- Modo de cálculo do reajuste em lote (RF-021).
-- ============================================================

create type public.price_adjustment_calculation as enum (
  'current_price',
  'recalculate'
);

alter table public.price_adjustments
  add column calculation_mode public.price_adjustment_calculation
    not null default 'current_price';

alter table public.price_adjustments
  add constraint price_adjustments_scope_check
    check (scope in ('selected', 'category', 'all'));
