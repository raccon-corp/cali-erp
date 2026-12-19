-- ============================================================
-- CALI ERP — Fase 2
-- Funções RPC para operações críticas (commit atômico).
-- As regras de negócio são validadas nos use-cases da aplicação;
-- estas funções persistem os dados de forma atômica e garantem as
-- invariantes de estoque e financeiro (RN-030, RN-025).
-- ============================================================

-- ------------------------------------------------------------
-- Sequências de documentos
-- ------------------------------------------------------------

create or replace function public.next_code(p_entity text, p_prefix text default '')
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_value bigint;
begin
  insert into number_sequences (entity, prefix, current_value)
  values (p_entity, coalesce(p_prefix, ''), 0)
  on conflict (entity) do nothing;

  update number_sequences
  set prefix = coalesce(p_prefix, ''),
      current_value = number_sequences.current_value + 1,
      updated_at = now()
  where entity = p_entity
  returning current_value into v_value;

  return coalesce(p_prefix, '') || lpad(v_value::text, 6, '0');
end;
$$;

grant execute on function public.next_code(text, text) to authenticated;

-- ------------------------------------------------------------
-- Confirmar venda (PDV)
-- ------------------------------------------------------------

create or replace function public.confirm_sale(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sale_id uuid;
  v_location_id uuid;
  v_item record;
  v_item_id uuid;
  v_comp record;
  v_si record;
  v_qty numeric;
  v_unit numeric;
  v_total numeric;
  v_new_qty numeric;
  v_new_avg numeric;
  v_new_total numeric;
  v_item_cost numeric;
  v_sale_cost numeric := 0;
  v_pay record;
  v_rec jsonb;
  v_inst record;
  v_rec_id uuid;
  v_tx record;
  v_cm record;
begin
  v_location_id := (p_payload->'sale'->>'location_id')::uuid;
  v_total := coalesce((p_payload->'sale'->>'total')::numeric, 0);

  insert into public.sales (
    code, status, cash_session_id, location_id, customer_id, seller_id,
    sale_date, subtotal, discount_amount, discount_authorized_by, total,
    cost_total, gross_profit, notes, created_by, confirmed_at
  )
  values (
    (p_payload->'sale'->>'code'),
    'confirmed',
    nullif(p_payload->'sale'->>'cash_session_id', '')::uuid,
    v_location_id,
    nullif(p_payload->'sale'->>'customer_id', '')::uuid,
    nullif(p_payload->'sale'->>'seller_id', '')::uuid,
    coalesce((p_payload->'sale'->>'sale_date')::timestamptz, now()),
    coalesce((p_payload->'sale'->>'subtotal')::numeric, 0),
    coalesce((p_payload->'sale'->>'discount_amount')::numeric, 0),
    nullif(p_payload->'sale'->>'discount_authorized_by', '')::uuid,
    v_total,
    0, 0,
    nullif(p_payload->'sale'->>'notes', ''),
    nullif(p_payload->'sale'->>'created_by', '')::uuid,
    now()
  )
  returning id into v_sale_id;

  for v_item in select * from jsonb_array_elements(coalesce(p_payload->'items', '[]'::jsonb)) loop
    insert into public.sale_items (
      sale_id, item_type, variant_id, kit_id, quantity, unit_price,
      discount_amount, total, cost_total, promotion_id,
      original_unit_price, sort_order
    )
    values (
      v_sale_id,
      (coalesce(v_item.value->>'item_type', 'variant'))::public.sale_item_type,
      nullif(v_item.value->>'variant_id', '')::uuid,
      nullif(v_item.value->>'kit_id', '')::uuid,
      coalesce((v_item.value->>'quantity')::numeric, 0),
      coalesce((v_item.value->>'unit_price')::numeric, 0),
      coalesce((v_item.value->>'discount_amount')::numeric, 0),
      coalesce((v_item.value->>'total')::numeric, 0),
      0,
      nullif(v_item.value->>'promotion_id', '')::uuid,
      nullif(v_item.value->>'original_unit_price', '')::numeric,
      coalesce((v_item.value->>'sort_order')::int, 0)
    )
    returning id into v_item_id;

    v_item_cost := 0;

    for v_comp in select * from jsonb_array_elements(coalesce(v_item.value->'components', '[]'::jsonb)) loop
      insert into public.stock_items (variant_id, location_id, quantity, reserved_quantity, average_cost, total_value)
      values (
        (v_comp.value->>'variant_id')::uuid, v_location_id, 0, 0, 0, 0
      )
      on conflict (variant_id, location_id) do nothing;

      select * into v_si
      from public.stock_items
      where variant_id = (v_comp.value->>'variant_id')::uuid
        and location_id = v_location_id
      for update;

      if not found then
        raise exception 'Saldo de estoque não encontrado para o item.';
      end if;

      v_qty := round(coalesce((v_comp.value->>'quantity')::numeric, 0), 3);

      if v_qty > (v_si.quantity - v_si.reserved_quantity) then
        raise exception 'Estoque insuficiente para concluir a venda.';
      end if;

      v_unit := round(v_si.average_cost, 2);
      v_total := round(v_qty * v_unit, 2);
      v_new_qty := round(v_si.quantity - v_qty, 3);
      v_new_avg := case when v_new_qty > 0 then round(v_si.average_cost, 2) else 0 end;
      v_new_total := round(v_new_qty * v_new_avg, 2);

      update public.stock_items
      set quantity = v_new_qty,
          average_cost = v_new_avg,
          total_value = v_new_total,
          updated_at = now()
      where id = v_si.id;

      insert into public.stock_movements (
        variant_id, location_id, type, direction, quantity, unit_cost,
        total_cost, balance_quantity, balance_average_cost, movement_date,
        origin, origin_id, created_by
      )
      values (
        (v_comp.value->>'variant_id')::uuid,
        v_location_id,
        'exit', -1, v_qty, v_unit, v_total, v_new_qty, v_new_avg,
        coalesce((p_payload->'sale'->>'sale_date')::timestamptz, now()),
        'sale', v_sale_id,
        nullif(p_payload->'sale'->>'created_by', '')::uuid
      );

      insert into public.sale_item_components (
        sale_item_id, variant_id, quantity, unit_cost, total_cost
      )
      values (
        v_item_id, (v_comp.value->>'variant_id')::uuid, v_qty, v_unit, v_total
      );

      v_item_cost := round(v_item_cost + v_total, 2);
    end loop;

    update public.sale_items
    set cost_total = v_item_cost
    where id = v_item_id;

    v_sale_cost := round(v_sale_cost + v_item_cost, 2);
  end loop;

  update public.sales
  set cost_total = v_sale_cost,
      gross_profit = round(v_total - v_sale_cost, 2)
  where id = v_sale_id;

  for v_pay in select * from jsonb_array_elements(coalesce(p_payload->'payments', '[]'::jsonb)) loop
    insert into public.sale_payments (
      sale_id, payment_method_id, amount, installments,
      fee_percent, fee_amount, net_amount, description
    )
    values (
      v_sale_id,
      nullif(v_pay.value->>'payment_method_id', '')::uuid,
      coalesce((v_pay.value->>'amount')::numeric, 0),
      coalesce((v_pay.value->>'installments')::int, 1),
      coalesce((v_pay.value->>'fee_percent')::numeric, 0),
      coalesce((v_pay.value->>'fee_amount')::numeric, 0),
      coalesce((v_pay.value->>'net_amount')::numeric, 0),
      nullif(v_pay.value->>'description', '')
    );
  end loop;

  v_rec := p_payload->'receivable';
  if v_rec is not null and jsonb_typeof(v_rec) = 'object' then
    insert into public.receivables (
      code, customer_id, category_id, origin, origin_id, description,
      competence_date, total_amount, paid_amount, status, created_by
    )
    values (
      (v_rec->>'code'),
      nullif(v_rec->>'customer_id', '')::uuid,
      null,
      'sale', v_sale_id,
      nullif(v_rec->>'description', ''),
      nullif(v_rec->>'competence_date', '')::date,
      coalesce((v_rec->>'total_amount')::numeric, 0),
      0, 'open',
      nullif(p_payload->'sale'->>'created_by', '')::uuid
    )
    returning id into v_rec_id;

    for v_inst in select * from jsonb_array_elements(coalesce(v_rec->'installments', '[]'::jsonb)) loop
      insert into public.receivable_installments (
        receivable_id, number, kind, due_date, expected_settlement_date,
        amount, fee_percent, fee_amount, net_amount, status
      )
      values (
        v_rec_id,
        coalesce((v_inst.value->>'number')::int, 1),
        coalesce(v_inst.value->>'kind', 'other')::public.receivable_kind,
        (v_inst.value->>'due_date')::date,
        nullif(v_inst.value->>'expected_settlement_date', '')::date,
        coalesce((v_inst.value->>'amount')::numeric, 0),
        coalesce((v_inst.value->>'fee_percent')::numeric, 0),
        coalesce((v_inst.value->>'fee_amount')::numeric, 0),
        coalesce((v_inst.value->>'net_amount')::numeric, 0),
        'open'
      );
    end loop;
  end if;

  for v_tx in select * from jsonb_array_elements(coalesce(p_payload->'transactions', '[]'::jsonb)) loop
    insert into public.financial_transactions (
      account_id, direction, amount, settled_at, competence_date,
      category_id, description, origin, origin_id, created_by
    )
    values (
      (v_tx.value->>'account_id')::uuid,
      coalesce(v_tx.value->>'direction', 'in')::public.financial_direction,
      coalesce((v_tx.value->>'amount')::numeric, 0),
      coalesce((p_payload->'sale'->>'sale_date')::timestamptz, now()),
      nullif(v_tx.value->>'competence_date', '')::date,
      nullif(v_tx.value->>'category_id', '')::uuid,
      nullif(v_tx.value->>'description', ''),
      coalesce(v_tx.value->>'origin', 'sale')::public.financial_origin,
      v_sale_id,
      nullif(p_payload->'sale'->>'created_by', '')::uuid
    );
  end loop;

  for v_cm in select * from jsonb_array_elements(coalesce(p_payload->'cash_movements', '[]'::jsonb)) loop
    insert into public.cash_session_movements (
      cash_session_id, type, amount, description, sale_id,
      payment_method_id, created_by
    )
    values (
      (p_payload->'sale'->>'cash_session_id')::uuid,
      coalesce(v_cm.value->>'type', 'sale')::public.cash_movement_type,
      coalesce((v_cm.value->>'amount')::numeric, 0),
      nullif(v_cm.value->>'description', ''),
      v_sale_id,
      nullif(v_cm.value->>'payment_method_id', '')::uuid,
      nullif(p_payload->'sale'->>'created_by', '')::uuid
    );
  end loop;

  return jsonb_build_object(
    'sale_id', v_sale_id,
    'code', p_payload->'sale'->>'code'
  );
end;
$$;

grant execute on function public.confirm_sale(jsonb) to authenticated;

-- ------------------------------------------------------------
-- Cancelar venda
-- ------------------------------------------------------------

create or replace function public.cancel_sale(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sale_id uuid := (p_payload->>'sale_id')::uuid;
  v_sale record;
  v_comp record;
  v_si record;
  v_qty numeric;
  v_unit numeric;
  v_total numeric;
  v_new_qty numeric;
  v_new_avg numeric;
  v_new_total numeric;
  v_tx record;
  v_inst record;
begin
  select * into v_sale from public.sales where id = v_sale_id for update;

  if not found then
    raise exception 'Venda não encontrada.';
  end if;

  if v_sale.status <> 'confirmed' then
    raise exception 'Somente vendas confirmadas podem ser canceladas.';
  end if;

  -- Bloqueia cancelamento se houver recebível já liquidado.
  if exists (
    select 1
    from public.receivables r
    join public.receivable_installments i on i.receivable_id = r.id
    where r.origin = 'sale' and r.origin_id = v_sale_id
      and i.status in ('paid', 'partial')
  ) then
    raise exception 'A venda possui recebíveis liquidados; use devolução.';
  end if;

  update public.sales
  set status = 'cancelled',
      cancelled_at = now(),
      cancel_reason = nullif(p_payload->>'reason', ''),
      cancelled_by = nullif(p_payload->>'user_id', '')::uuid,
      updated_at = now()
  where id = v_sale_id;

  -- Reverte estoque dos componentes.
  for v_comp in
    select sic.variant_id, sum(sic.quantity) as quantity
    from public.sale_items si
    join public.sale_item_components sic on sic.sale_item_id = si.id
    where si.sale_id = v_sale_id
    group by sic.variant_id
  loop
    select * into v_si
    from public.stock_items
    where variant_id = v_comp.variant_id
      and location_id = v_sale.location_id
    for update;

    if found then
      v_qty := round(v_comp.quantity, 3);
      v_unit := round(v_si.average_cost, 2);
      v_total := round(v_qty * v_unit, 2);
      v_new_qty := round(v_si.quantity + v_qty, 3);
      v_new_avg := case when v_new_qty > 0 then round((v_si.total_value + v_total) / v_new_qty, 2) else 0 end;
      v_new_total := round(v_si.total_value + v_total, 2);

      update public.stock_items
      set quantity = v_new_qty,
          average_cost = v_new_avg,
          total_value = v_new_total,
          updated_at = now()
      where id = v_si.id;

      insert into public.stock_movements (
        variant_id, location_id, type, direction, quantity, unit_cost,
        total_cost, balance_quantity, balance_average_cost, movement_date,
        origin, origin_id, reason, created_by
      )
      values (
        v_comp.variant_id, v_sale.location_id, 'entry', 1, v_qty,
        v_unit, v_total, v_new_qty, v_new_avg, now(),
        'sale_return', v_sale_id, 'Cancelamento de venda',
        nullif(p_payload->>'user_id', '')::uuid
      );
    end if;
  end loop;

  -- Reverte lançamentos financeiros.
  for v_tx in
    select * from public.financial_transactions
    where origin_id = v_sale_id and origin in ('sale', 'card_settlement')
  loop
    insert into public.financial_transactions (
      account_id, direction, amount, settled_at, competence_date,
      category_id, description, origin, origin_id, related_transaction_id, created_by
    )
    values (
      v_tx.account_id,
      case when v_tx.direction = 'in' then 'out' else 'in' end,
      v_tx.amount, now(), v_tx.competence_date, v_tx.category_id,
      'Estorno de venda', 'sale_return', v_sale_id, v_tx.id,
      nullif(p_payload->>'user_id', '')::uuid
    );
  end loop;

  -- Cancela recebíveis em aberto.
  update public.receivable_installments i
  set status = 'cancelled', updated_at = now()
  from public.receivables r
  where i.receivable_id = r.id
    and r.origin = 'sale' and r.origin_id = v_sale_id
    and i.status not in ('paid', 'cancelled');

  update public.receivables r
  set status = 'cancelled',
      cancelled_at = now(),
      updated_at = now()
  where r.origin = 'sale' and r.origin_id = v_sale_id
    and r.status <> 'cancelled';

  -- Reverte movimento de caixa.
  if v_sale.cash_session_id is not null then
    insert into public.cash_session_movements (
      cash_session_id, type, amount, description, sale_id, created_by
    )
    values (
      v_sale.cash_session_id, 'sale_return', -v_sale.total,
      'Cancelamento de venda', v_sale_id,
      nullif(p_payload->>'user_id', '')::uuid
    );
  end if;

  return jsonb_build_object('sale_id', v_sale_id);
end;
$$;

grant execute on function public.cancel_sale(jsonb) to authenticated;

-- ------------------------------------------------------------
-- Devolução (total ou parcial)
-- ------------------------------------------------------------

create or replace function public.register_sale_return(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sale_id uuid := (p_payload->>'sale_id')::uuid;
  v_sale record;
  v_return_id uuid;
  v_item record;
  v_pay record;
  v_si record;
  v_qty numeric;
  v_unit numeric;
  v_total numeric;
  v_new_qty numeric;
  v_new_avg numeric;
  v_new_total numeric;
  v_refund numeric := 0;
begin
  select * into v_sale from public.sales where id = v_sale_id for update;

  if not found then
    raise exception 'Venda não encontrada.';
  end if;

  if v_sale.status not in ('confirmed', 'partially_returned') then
    raise exception 'Venda não pode ser devolvida no status atual.';
  end if;

  select coalesce(sum(coalesce((v.value->>'amount')::numeric, 0)), 0)
    into v_refund
  from jsonb_array_elements(coalesce(p_payload->'payments', '[]'::jsonb)) v;

  insert into public.sale_returns (
    code, sale_id, status, returned_at, reason, refund_amount, notes, created_by
  )
  values (
    (p_payload->>'code'), v_sale_id, 'confirmed', now(),
    nullif(p_payload->>'reason', ''), v_refund,
    nullif(p_payload->>'notes', ''),
    nullif(p_payload->>'created_by', '')::uuid
  )
  returning id into v_return_id;

  for v_item in select * from jsonb_array_elements(coalesce(p_payload->'items', '[]'::jsonb)) loop
    insert into public.sale_return_items (
      sale_return_id, sale_item_id, variant_id, quantity,
      unit_price, refund_amount, restock
    )
    values (
      v_return_id,
      nullif(v_item.value->>'sale_item_id', '')::uuid,
      (v_item.value->>'variant_id')::uuid,
      coalesce((v_item.value->>'quantity')::numeric, 0),
      coalesce((v_item.value->>'unit_price')::numeric, 0),
      coalesce((v_item.value->>'refund_amount')::numeric, 0),
      coalesce((v_item.value->>'restock')::boolean, true)
    );

    if coalesce((v_item.value->>'restock')::boolean, true) then
      select * into v_si
      from public.stock_items
      where variant_id = (v_item.value->>'variant_id')::uuid
        and location_id = v_sale.location_id
      for update;

      if found then
        v_qty := round(coalesce((v_item.value->>'quantity')::numeric, 0), 3);
        v_unit := round(v_si.average_cost, 2);
        v_total := round(v_qty * v_unit, 2);
        v_new_qty := round(v_si.quantity + v_qty, 3);
        v_new_avg := case when v_new_qty > 0 then round((v_si.total_value + v_total) / v_new_qty, 2) else 0 end;
        v_new_total := round(v_si.total_value + v_total, 2);

        update public.stock_items
        set quantity = v_new_qty,
            average_cost = v_new_avg,
            total_value = v_new_total,
            updated_at = now()
        where id = v_si.id;

        insert into public.stock_movements (
          variant_id, location_id, type, direction, quantity, unit_cost,
          total_cost, balance_quantity, balance_average_cost, movement_date,
          origin, origin_id, reason, created_by
        )
        values (
          (v_item.value->>'variant_id')::uuid, v_sale.location_id, 'entry', 1,
          v_qty, v_unit, v_total, v_new_qty, v_new_avg, now(),
          'sale_return', v_return_id, 'Devolução de venda',
          nullif(p_payload->>'created_by', '')::uuid
        );
      end if;
    end if;
  end loop;

  for v_pay in select * from jsonb_array_elements(coalesce(p_payload->'payments', '[]'::jsonb)) loop
    insert into public.sale_return_payments (
      sale_return_id, account_id, payment_method_id, amount
    )
    values (
      v_return_id,
      nullif(v_pay.value->>'account_id', '')::uuid,
      nullif(v_pay.value->>'payment_method_id', '')::uuid,
      coalesce((v_pay.value->>'amount')::numeric, 0)
    );

    if nullif(v_pay.value->>'account_id', '')::uuid is not null then
      insert into public.financial_transactions (
        account_id, direction, amount, settled_at, description,
        origin, origin_id, created_by
      )
      values (
        nullif(v_pay.value->>'account_id', '')::uuid, 'out',
        coalesce((v_pay.value->>'amount')::numeric, 0), now(),
        'Devolução de venda', 'sale_return', v_return_id,
        nullif(p_payload->>'created_by', '')::uuid
      );
    end if;
  end loop;

  update public.sales
  set status = case when v_refund >= v_sale.total then 'returned' else 'partially_returned' end,
      updated_at = now()
  where id = v_sale_id;

  return jsonb_build_object('return_id', v_return_id);
end;
$$;

grant execute on function public.register_sale_return(jsonb) to authenticated;

-- ------------------------------------------------------------
-- Pagamento de conta a pagar
-- ------------------------------------------------------------

create or replace function public.settle_payable(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inst_id uuid := (p_payload->>'installment_id')::uuid;
  v_inst record;
  v_payable record;
  v_amount numeric := coalesce((p_payload->>'amount')::numeric, 0);
  v_interest numeric := coalesce((p_payload->>'interest_amount')::numeric, 0);
  v_fine numeric := coalesce((p_payload->>'fine_amount')::numeric, 0);
  v_discount numeric := coalesce((p_payload->>'discount_amount')::numeric, 0);
  v_new_paid numeric;
  v_cash_out numeric;
  v_payment_id uuid;
  v_status financial_status;
begin
  if v_amount <= 0 then
    raise exception 'Valor do pagamento deve ser maior que zero.';
  end if;

  select * into v_inst
  from public.payable_installments
  where id = v_inst_id
  for update;

  if not found then
    raise exception 'Parcela não encontrada.';
  end if;

  if v_inst.status in ('paid', 'cancelled') then
    raise exception 'Parcela não pode ser paga no status atual.';
  end if;

  select * into v_payable from public.payables where id = v_inst.payable_id for update;

  v_new_paid := round(v_inst.paid_amount + v_amount, 2);
  v_status := case when v_new_paid >= v_inst.amount then 'paid'::financial_status else 'partial'::financial_status end;

  update public.payable_installments
  set paid_amount = v_new_paid,
      status = v_status,
      paid_at = case when v_status = 'paid' then now() else paid_at end,
      updated_at = now()
  where id = v_inst_id;

  update public.payables
  set paid_amount = round(paid_amount + v_amount, 2),
      updated_at = now()
  where id = v_inst.payable_id;

  v_status := (
    select case
      when bool_and(i.status = 'paid') then 'paid'::financial_status
      when bool_or(i.status in ('paid', 'partial')) then 'partial'::financial_status
      else 'open'::financial_status
    end
    from public.payable_installments i
    where i.payable_id = v_inst.payable_id
  );

  update public.payables set status = v_status, updated_at = now()
  where id = v_inst.payable_id;

  insert into public.payable_payments (
    payable_id, installment_id, account_id, amount, interest_amount,
    fine_amount, discount_amount, paid_at, notes, created_by
  )
  values (
    v_inst.payable_id, v_inst_id, nullif(p_payload->>'account_id', '')::uuid,
    v_amount, v_interest, v_fine, v_discount, now(),
    nullif(p_payload->>'notes', ''),
    nullif(p_payload->>'created_by', '')::uuid
  )
  returning id into v_payment_id;

  v_cash_out := round(v_amount + v_interest + v_fine - v_discount, 2);

  if nullif(p_payload->>'account_id', '')::uuid is not null and v_cash_out > 0 then
    insert into public.financial_transactions (
      account_id, direction, amount, settled_at, competence_date,
      category_id, description, origin, origin_id, created_by
    )
    values (
      nullif(p_payload->>'account_id', '')::uuid, 'out', v_cash_out, now(),
      v_inst.due_date, v_payable.category_id, 'Pagamento de conta',
      'payable', v_inst.payable_id, nullif(p_payload->>'created_by', '')::uuid
    );
  end if;

  return jsonb_build_object('payment_id', v_payment_id);
end;
$$;

grant execute on function public.settle_payable(jsonb) to authenticated;

-- ------------------------------------------------------------
-- Recebimento de conta a receber
-- ------------------------------------------------------------

create or replace function public.settle_receivable(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inst_id uuid := (p_payload->>'installment_id')::uuid;
  v_inst record;
  v_rec record;
  v_amount numeric := coalesce((p_payload->>'amount')::numeric, 0);
  v_interest numeric := coalesce((p_payload->>'interest_amount')::numeric, 0);
  v_fine numeric := coalesce((p_payload->>'fine_amount')::numeric, 0);
  v_discount numeric := coalesce((p_payload->>'discount_amount')::numeric, 0);
  v_new_paid numeric;
  v_cash_in numeric;
  v_payment_id uuid;
  v_status financial_status;
begin
  if v_amount <= 0 then
    raise exception 'Valor do recebimento deve ser maior que zero.';
  end if;

  select * into v_inst
  from public.receivable_installments
  where id = v_inst_id
  for update;

  if not found then
    raise exception 'Parcela não encontrada.';
  end if;

  if v_inst.status in ('paid', 'cancelled') then
    raise exception 'Parcela não pode ser recebida no status atual.';
  end if;

  select * into v_rec from public.receivables where id = v_inst.receivable_id for update;

  v_new_paid := round(v_inst.paid_amount + v_amount, 2);
  v_status := case when v_new_paid >= v_inst.amount then 'paid'::financial_status else 'partial'::financial_status end;

  update public.receivable_installments
  set paid_amount = v_new_paid,
      status = v_status,
      paid_at = case when v_status = 'paid' then now() else paid_at end,
      updated_at = now()
  where id = v_inst_id;

  update public.receivables
  set paid_amount = round(paid_amount + v_amount, 2),
      updated_at = now()
  where id = v_inst.receivable_id;

  v_status := (
    select case
      when bool_and(i.status = 'paid') then 'paid'::financial_status
      when bool_or(i.status in ('paid', 'partial')) then 'partial'::financial_status
      else 'open'::financial_status
    end
    from public.receivable_installments i
    where i.receivable_id = v_inst.receivable_id
  );

  update public.receivables set status = v_status, updated_at = now()
  where id = v_inst.receivable_id;

  insert into public.receivable_payments (
    receivable_id, installment_id, account_id, amount, interest_amount,
    fine_amount, discount_amount, received_at, notes, created_by
  )
  values (
    v_inst.receivable_id, v_inst_id, nullif(p_payload->>'account_id', '')::uuid,
    v_amount, v_interest, v_fine, v_discount, now(),
    nullif(p_payload->>'notes', ''),
    nullif(p_payload->>'created_by', '')::uuid
  )
  returning id into v_payment_id;

  v_cash_in := round(v_amount + v_interest + v_fine - v_discount, 2);

  if nullif(p_payload->>'account_id', '')::uuid is not null and v_cash_in > 0 then
    insert into public.financial_transactions (
      account_id, direction, amount, settled_at, competence_date,
      category_id, description, origin, origin_id, created_by
    )
    values (
      nullif(p_payload->>'account_id', '')::uuid, 'in', v_cash_in, now(),
      v_inst.due_date, v_rec.category_id, 'Recebimento de conta',
      'receivable', v_inst.receivable_id, nullif(p_payload->>'created_by', '')::uuid
    );
  end if;

  return jsonb_build_object('payment_id', v_payment_id);
end;
$$;

grant execute on function public.settle_receivable(jsonb) to authenticated;

-- ------------------------------------------------------------
-- Liquidação/conciliação de recebível de cartão
-- ------------------------------------------------------------

create or replace function public.settle_card_receivable(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inst_id uuid := (p_payload->>'installment_id')::uuid;
  v_inst record;
  v_rec record;
  v_amount numeric := coalesce((p_payload->>'amount')::numeric, 0);
  v_new_paid numeric;
  v_settlement_id uuid;
  v_status financial_status;
begin
  if v_amount <= 0 then
    raise exception 'Valor da liquidação deve ser maior que zero.';
  end if;

  select * into v_inst
  from public.receivable_installments
  where id = v_inst_id
  for update;

  if not found then
    raise exception 'Parcela não encontrada.';
  end if;

  if v_inst.status in ('paid', 'cancelled') then
    raise exception 'Parcela não pode ser liquidada no status atual.';
  end if;

  select * into v_rec from public.receivables where id = v_inst.receivable_id for update;

  v_new_paid := round(v_inst.paid_amount + v_amount, 2);
  v_status := case when v_new_paid >= v_inst.amount then 'paid'::financial_status else 'partial'::financial_status end;

  update public.receivable_installments
  set paid_amount = v_new_paid,
      status = v_status,
      paid_at = case when v_status = 'paid' then now() else paid_at end,
      settled_at = now(),
      settlement_account_id = nullif(p_payload->>'account_id', '')::uuid,
      updated_at = now()
  where id = v_inst_id;

  update public.receivables
  set paid_amount = round(paid_amount + v_amount, 2),
      updated_at = now()
  where id = v_inst.receivable_id;

  v_status := (
    select case
      when bool_and(i.status = 'paid') then 'paid'::financial_status
      when bool_or(i.status in ('paid', 'partial')) then 'partial'::financial_status
      else 'open'::financial_status
    end
    from public.receivable_installments i
    where i.receivable_id = v_inst.receivable_id
  );

  update public.receivables set status = v_status, updated_at = now()
  where id = v_inst.receivable_id;

  insert into public.receivable_settlements (
    installment_id, account_id, amount, settled_at, notes, created_by
  )
  values (
    v_inst_id, nullif(p_payload->>'account_id', '')::uuid, v_amount, now(),
    nullif(p_payload->>'notes', ''),
    nullif(p_payload->>'created_by', '')::uuid
  )
  returning id into v_settlement_id;

  if nullif(p_payload->>'account_id', '')::uuid is not null then
    insert into public.financial_transactions (
      account_id, direction, amount, settled_at, description,
      origin, origin_id, created_by
    )
    values (
      nullif(p_payload->>'account_id', '')::uuid, 'in', v_amount, now(),
      'Liquidação de cartão', 'card_settlement', v_inst_id,
      nullif(p_payload->>'created_by', '')::uuid
    );
  end if;

  return jsonb_build_object('settlement_id', v_settlement_id);
end;
$$;

grant execute on function public.settle_card_receivable(jsonb) to authenticated;

-- ------------------------------------------------------------
-- Recebimento de compra (parcial ou integral)
-- ------------------------------------------------------------

create or replace function public.receive_purchase(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid := (p_payload->>'order_id')::uuid;
  v_order record;
  v_receipt_id uuid;
  v_location_id uuid := (p_payload->>'location_id')::uuid;
  v_item record;
  v_si record;
  v_qty numeric;
  v_unit numeric;
  v_total numeric;
  v_new_qty numeric;
  v_new_avg numeric;
  v_new_total numeric;
  v_receipt_total numeric := 0;
  v_variant record;
  v_payables jsonb;
  v_inst record;
  v_payable_id uuid;
  v_all_received boolean;
begin
  select * into v_order from public.purchase_orders where id = v_order_id for update;

  if not found then
    raise exception 'Pedido de compra não encontrado.';
  end if;

  if v_order.status not in ('ordered', 'partially_received') then
    raise exception 'Pedido não pode ser recebido no status atual.';
  end if;

  insert into public.purchase_receipts (
    code, purchase_order_id, received_at, received_by, invoice_number,
    invoice_date, total, notes
  )
  values (
    (p_payload->>'code'), v_order_id,
    coalesce((p_payload->>'received_at')::timestamptz, now()),
    nullif(p_payload->>'received_by', '')::uuid,
    nullif(p_payload->>'invoice_number', ''),
    nullif(p_payload->>'invoice_date', '')::date,
    0, nullif(p_payload->>'notes', '')
  )
  returning id into v_receipt_id;

  for v_item in select * from jsonb_array_elements(coalesce(p_payload->'items', '[]'::jsonb)) loop
    v_qty := round(coalesce((v_item.value->>'quantity')::numeric, 0), 3);
    v_unit := round(coalesce((v_item.value->>'unit_cost')::numeric, 0), 2);
    v_total := round(coalesce((v_item.value->>'total')::numeric, 0), 2);

    if v_total = 0 and v_qty > 0 then
      v_total := round(v_qty * v_unit, 2);
    end if;

    select * into v_si
    from public.stock_items
    where variant_id = (v_item.value->>'variant_id')::uuid
      and location_id = v_location_id
    for update;

    if not found then
      insert into public.stock_items (variant_id, location_id, quantity, reserved_quantity, average_cost, total_value)
      values ((v_item.value->>'variant_id')::uuid, v_location_id, 0, 0, 0, 0)
      on conflict (variant_id, location_id) do nothing;

      select * into v_si
      from public.stock_items
      where variant_id = (v_item.value->>'variant_id')::uuid
        and location_id = v_location_id
      for update;
    end if;

    v_new_qty := round(v_si.quantity + v_qty, 3);
    v_new_total := round(v_si.total_value + v_total, 2);
    v_new_avg := case when v_new_qty > 0 then round(v_new_total / v_new_qty, 2) else 0 end;

    update public.stock_items
    set quantity = v_new_qty,
        average_cost = v_new_avg,
        total_value = v_new_total,
        updated_at = now()
    where id = v_si.id;

    insert into public.stock_movements (
      variant_id, location_id, type, direction, quantity, unit_cost,
      total_cost, balance_quantity, balance_average_cost, movement_date,
      origin, origin_id, purchase_receipt_id, created_by
    )
    values (
      (v_item.value->>'variant_id')::uuid, v_location_id, 'entry', 1, v_qty,
      v_unit, v_total, v_new_qty, v_new_avg,
      coalesce((p_payload->>'received_at')::timestamptz, now()),
      'purchase', v_receipt_id, v_receipt_id,
      nullif(p_payload->>'received_by', '')::uuid
    );

    insert into public.purchase_receipt_items (
      receipt_id, order_item_id, variant_id, quantity, unit_cost, total
    )
    values (
      v_receipt_id,
      nullif(v_item.value->>'order_item_id', '')::uuid,
      (v_item.value->>'variant_id')::uuid,
      v_qty, v_unit, v_total
    );

    update public.purchase_order_items
    set received_quantity = round(received_quantity + v_qty, 3)
    where id = nullif(v_item.value->>'order_item_id', '')::uuid;

    -- Atualiza custo do produto e histórico (RN-028).
    select * into v_variant
    from public.product_variants
    where id = (v_item.value->>'variant_id')::uuid;

    if found then
      update public.product_variants
      set purchase_cost = v_unit, updated_at = now()
      where id = v_variant.id;

      insert into public.product_price_history (
        variant_id, purchase_cost, additional_cost, tax_rate,
        margin_percent, markup_percent, suggested_price, sale_price,
        min_price, source, changed_by, effective_at
      )
      values (
        v_variant.id, v_unit, v_variant.additional_cost, v_variant.tax_rate,
        v_variant.desired_margin_percent, v_variant.markup_percent,
        v_variant.suggested_price, v_variant.sale_price, v_variant.min_price,
        'purchase', nullif(p_payload->>'received_by', '')::uuid, now()
      );
    end if;

    v_receipt_total := round(v_receipt_total + v_total, 2);
  end loop;

  update public.purchase_receipts set total = v_receipt_total where id = v_receipt_id;

  select not exists (
    select 1 from public.purchase_order_items
    where purchase_order_id = v_order_id
      and round(received_quantity, 3) < round(quantity, 3)
  ) into v_all_received;

  update public.purchase_orders
  set status = case when v_all_received then 'received' else 'partially_received' end,
      updated_at = now()
  where id = v_order_id;

  v_payables := p_payload->'payables';
  if v_payables is not null and jsonb_typeof(v_payables) = 'object' then
    insert into public.payables (
      code, supplier_id, category_id, origin, origin_id, description,
      document_date, competence_date, total_amount, paid_amount, status, created_by
    )
    values (
      (v_payables->>'code'), v_order.supplier_id, null,
      'purchase', v_receipt_id,
      nullif(v_payables->>'description', ''),
      nullif(p_payload->>'invoice_date', '')::date,
      nullif(v_payables->>'competence_date', '')::date,
      coalesce((v_payables->>'total_amount')::numeric, v_receipt_total),
      0, 'open',
      nullif(p_payload->>'received_by', '')::uuid
    )
    returning id into v_payable_id;

    for v_inst in select * from jsonb_array_elements(coalesce(v_payables->'installments', '[]'::jsonb)) loop
      insert into public.payable_installments (
        payable_id, number, due_date, amount, status
      )
      values (
        v_payable_id,
        coalesce((v_inst.value->>'number')::int, 1),
        (v_inst.value->>'due_date')::date,
        coalesce((v_inst.value->>'amount')::numeric, 0),
        'open'
      );
    end loop;
  end if;

  return jsonb_build_object(
    'receipt_id', v_receipt_id,
    'code', p_payload->>'code'
  );
end;
$$;

grant execute on function public.receive_purchase(jsonb) to authenticated;

-- ------------------------------------------------------------
-- Aprovar ajustes de inventário
-- ------------------------------------------------------------

create or replace function public.approve_inventory_count(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count_id uuid := (p_payload->>'count_id')::uuid;
  v_count record;
  v_item record;
  v_si record;
  v_qty numeric;
  v_unit numeric;
  v_total numeric;
  v_new_qty numeric;
  v_new_avg numeric;
  v_new_total numeric;
  v_direction smallint;
begin
  select * into v_count from public.inventory_counts where id = v_count_id for update;

  if not found then
    raise exception 'Inventário não encontrado.';
  end if;

  if v_count.status in ('approved', 'cancelled') then
    raise exception 'Inventário já foi finalizado.';
  end if;

  for v_item in
    select * from public.inventory_count_items
    where count_id = v_count_id and divergence is not null and divergence <> 0
  loop
    v_direction := case when v_item.divergence > 0 then 1 else -1 end;
    v_qty := round(abs(v_item.divergence), 3);

    select * into v_si
    from public.stock_items
    where variant_id = v_item.variant_id
      and location_id = v_count.location_id
    for update;

    if not found then
      insert into public.stock_items (variant_id, location_id, quantity, reserved_quantity, average_cost, total_value)
      values (v_item.variant_id, v_count.location_id, 0, 0, 0, 0)
      on conflict (variant_id, location_id) do nothing;

      select * into v_si
      from public.stock_items
      where variant_id = v_item.variant_id
        and location_id = v_count.location_id
      for update;
    end if;

    v_unit := round(v_si.average_cost, 2);
    v_total := round(v_qty * v_unit, 2);

    if v_direction = 1 then
      v_new_qty := round(v_si.quantity + v_qty, 3);
      v_new_total := round(v_si.total_value + v_total, 2);
      v_new_avg := case when v_new_qty > 0 then round(v_new_total / v_new_qty, 2) else 0 end;
    else
      if v_qty > (v_si.quantity - v_si.reserved_quantity) then
        raise exception 'Estoque insuficiente para aplicar o ajuste de inventário.';
      end if;
      v_new_qty := round(v_si.quantity - v_qty, 3);
      v_new_avg := case when v_new_qty > 0 then round(v_si.average_cost, 2) else 0 end;
      v_new_total := round(v_new_qty * v_new_avg, 2);
    end if;

    update public.stock_items
    set quantity = v_new_qty,
        average_cost = v_new_avg,
        total_value = v_new_total,
        updated_at = now()
    where id = v_si.id;

    insert into public.stock_movements (
      variant_id, location_id, type, direction, quantity, unit_cost,
      total_cost, balance_quantity, balance_average_cost, movement_date,
      origin, origin_id, reason, created_by
    )
    values (
      v_item.variant_id, v_count.location_id, 'inventory', v_direction, v_qty,
      v_unit, v_total, v_new_qty, v_new_avg, now(),
      'inventory', v_count_id, 'Ajuste de inventário',
      nullif(p_payload->>'approved_by', '')::uuid
    );
  end loop;

  update public.inventory_counts
  set status = 'approved',
      approved_at = now(),
      approved_by = nullif(p_payload->>'approved_by', '')::uuid,
      updated_at = now()
  where id = v_count_id;

  return jsonb_build_object('count_id', v_count_id);
end;
$$;

grant execute on function public.approve_inventory_count(jsonb) to authenticated;

-- ------------------------------------------------------------
-- Fechamento de caixa
-- ------------------------------------------------------------

create or replace function public.close_cash_session(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session_id uuid := (p_payload->>'session_id')::uuid;
  v_session record;
  v_closing numeric := coalesce((p_payload->>'closing_amount')::numeric, 0);
  v_expected numeric;
  v_difference numeric;
begin
  select * into v_session from public.cash_sessions where id = v_session_id for update;

  if not found then
    raise exception 'Sessão de caixa não encontrada.';
  end if;

  if v_session.status <> 'open' then
    raise exception 'Sessão de caixa já está fechada.';
  end if;

  v_expected := coalesce((p_payload->>'expected_amount')::numeric, v_session.expected_amount);
  v_difference := round(v_closing - v_expected, 2);

  update public.cash_sessions
  set status = 'closed',
      closing_amount = v_closing,
      expected_amount = v_expected,
      difference = v_difference,
      closed_at = now(),
      closed_by = nullif(p_payload->>'closed_by', '')::uuid,
      notes = nullif(p_payload->>'notes', ''),
      updated_at = now()
  where id = v_session_id;

  if nullif(p_payload->>'account_id', '')::uuid is not null and v_difference <> 0 then
    insert into public.financial_transactions (
      account_id, direction, amount, settled_at, description,
      origin, origin_id, created_by
    )
    values (
      nullif(p_payload->>'account_id', '')::uuid,
      case when v_difference > 0 then 'in' else 'out' end,
      abs(v_difference), now(), 'Ajuste de fechamento de caixa',
      'closing', v_session_id, nullif(p_payload->>'closed_by', '')::uuid
    );
  end if;

  return jsonb_build_object('session_id', v_session_id, 'difference', v_difference);
end;
$$;

grant execute on function public.close_cash_session(jsonb) to authenticated;
