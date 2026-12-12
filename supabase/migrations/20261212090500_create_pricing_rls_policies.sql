-- ============================================================
-- RLS — MOD-03 — Formação de preços
-- anon bloqueado; authenticated com acesso total; service_role ignora RLS.
-- ============================================================

do $$
declare
  table_name text;
begin
  foreach table_name in array array['payment_methods', 'pricing_settings']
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
