-- ============================================================
-- CALI ERP — Fase 2
-- RLS das novas tabelas (empresa única, authenticated).
--
-- - Tabelas de cadastro/configuração: acesso total.
-- - Documentos de negócio (vendas, contas, inventário, caixa):
--   leitura, inserção e atualização; sem exclusão (RN-025).
-- - Registros imutáveis (transações, pagamentos, movimentações,
--   componentes, histórico e auditoria): apenas leitura e inserção.
-- ============================================================

do $$
declare
  table_name text;
begin
  -- Acesso total (cadastro e configuração).
  foreach table_name in array array[
    'financial_accounts',
    'financial_categories',
    'customers',
    'customer_segments',
    'customer_segment_members',
    'customer_notes',
    'kits',
    'kit_items',
    'promotions',
    'promotion_targets',
    'promotion_items',
    'promotion_usage',
    'company_settings',
    'number_sequences',
    'payment_method_fee_tiers'
  ]
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format(
      'create policy %I on public.%I for all to authenticated using (true) with check (true)',
      table_name || '_authenticated_all', table_name
    );
  end loop;

  -- Documentos de negócio: sem exclusão.
  foreach table_name in array array[
    'payables',
    'payable_installments',
    'receivables',
    'receivable_installments',
    'sales',
    'sale_items',
    'sale_returns',
    'cash_sessions',
    'inventory_counts',
    'inventory_count_items'
  ]
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format(
      'create policy %I on public.%I for select to authenticated using (true)',
      table_name || '_select', table_name
    );
    execute format(
      'create policy %I on public.%I for insert to authenticated with check (true)',
      table_name || '_insert', table_name
    );
    execute format(
      'create policy %I on public.%I for update to authenticated using (true) with check (true)',
      table_name || '_update', table_name
    );
  end loop;

  -- Registros imutáveis: apenas leitura e inserção.
  foreach table_name in array array[
    'financial_transactions',
    'payable_payments',
    'receivable_payments',
    'receivable_settlements',
    'cash_session_movements',
    'sale_payments',
    'sale_item_components',
    'sale_return_items',
    'sale_return_payments',
    'kit_price_history',
    'activity_logs',
    'inventory_count_entries'
  ]
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format(
      'create policy %I on public.%I for select to authenticated using (true)',
      table_name || '_select', table_name
    );
    execute format(
      'create policy %I on public.%I for insert to authenticated with check (true)',
      table_name || '_insert', table_name
    );
  end loop;
end;
$$;
