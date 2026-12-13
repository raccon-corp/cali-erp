-- ============================================================
-- MOD-04 — Controle de estoque
-- Ajustes para suportar a operação do módulo sem funções RPC:
-- direção do movimento, invariantes de saldo, índices, local
-- padrão, backfill de saldos e imutabilidade do histórico.
-- ============================================================

-- 1. Direção do movimento.
--    `quantity` é sempre positiva; a direção informa se a
--    movimentação aumenta (1) ou reduz (-1) o saldo. Necessária
--    para tipos ambíguos como adjustment e inventory.
alter table public.stock_movements
  add column direction smallint not null default 1
  check (direction in (-1, 1));

-- Atualiza movimentos de saída existentes (por segurança).
update public.stock_movements
set direction = -1
where type in ('exit', 'transfer_out', 'loss', 'damage');

-- 2. Invariantes de saldo (RN-009 e consistência das reservas).
alter table public.stock_items
  add constraint stock_items_quantity_nonnegative
  check (quantity >= 0),
  add constraint stock_items_reserved_within_quantity
  check (reserved_quantity <= quantity);

-- 3. Índices de consulta.
create index stock_movements_movement_date_idx
  on public.stock_movements (movement_date desc);

create unique index stock_locations_name_unique
  on public.stock_locations (lower(name));

-- 4. Local padrão inicial.
insert into public.stock_locations (name, kind)
select 'Loja', 'store'
where not exists (select 1 from public.stock_locations);

-- 5. Backfill de saldos zerados para todas as combinações existentes.
insert into public.stock_items (variant_id, location_id)
select v.id, l.id
from public.product_variants v
cross join public.stock_locations l
on conflict (variant_id, location_id) do nothing;

-- 6. Imutabilidade do histórico de movimentações (RN-025).
--    O histórico permite apenas leitura e inserção; correções são
--    feitas via movimentos de estorno, nunca alterando o original.
drop policy if exists stock_movements_authenticated_all
  on public.stock_movements;

create policy stock_movements_select on public.stock_movements
  for select to authenticated using (true);

create policy stock_movements_insert on public.stock_movements
  for insert to authenticated with check (true);

-- 7. Transferências não podem ser apagadas; itens são imutáveis.
drop policy if exists stock_transfers_authenticated_all
  on public.stock_transfers;

create policy stock_transfers_select on public.stock_transfers
  for select to authenticated using (true);

create policy stock_transfers_insert on public.stock_transfers
  for insert to authenticated with check (true);

create policy stock_transfers_update on public.stock_transfers
  for update to authenticated using (true) with check (true);

drop policy if exists stock_transfer_items_authenticated_all
  on public.stock_transfer_items;

create policy stock_transfer_items_select on public.stock_transfer_items
  for select to authenticated using (true);

create policy stock_transfer_items_insert on public.stock_transfer_items
  for insert to authenticated with check (true);
