-- ============================================================
-- RLS — Fase 1 (empresa única)
-- anon bloqueado; authenticated com acesso total; service_role ignora RLS.
-- ============================================================

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'product_categories',
    'taxes',
    'products',
    'product_variants',
    'product_images',
    'price_adjustments',
    'price_adjustment_items',
    'product_price_history',
    'stock_locations',
    'stock_items',
    'stock_movements',
    'stock_reservations',
    'stock_transfers',
    'stock_transfer_items',
    'suppliers',
    'product_suppliers',
    'purchase_orders',
    'purchase_order_items',
    'purchase_receipts',
    'purchase_receipt_items'
  ]
  loop
    execute format(
      'alter table public.%I enable row level security',
      table_name
    );

    execute format(
      'create policy %I on public.%I for all to authenticated using (true) with check (true)',
      table_name || '_authenticated_all',
      table_name
    );
  end loop;
end;
$$;
