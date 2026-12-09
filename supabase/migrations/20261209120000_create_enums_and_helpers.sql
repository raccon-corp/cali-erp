-- ============================================================
-- CALI ERP — Fase 1
-- Enums e helpers compartilhados
-- ============================================================

create type public.discount_type as enum ('percentage', 'value');

create type public.movement_origin as enum (
  'purchase',
  'return',
  'adjustment',
  'inventory',
  'transfer',
  'manual'
);

create type public.stock_movement_type as enum (
  'entry',
  'exit',
  'transfer_in',
  'transfer_out',
  'loss',
  'damage',
  'return',
  'adjustment',
  'inventory'
);

create type public.stock_reservation_status as enum (
  'active',
  'consumed',
  'released',
  'expired'
);

create type public.transfer_status as enum (
  'draft',
  'in_transit',
  'completed',
  'cancelled'
);

create type public.purchase_status as enum (
  'draft',
  'ordered',
  'partially_received',
  'received',
  'cancelled'
);

-- Atualiza updated_at automaticamente em tabelas que possuem a coluna.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
