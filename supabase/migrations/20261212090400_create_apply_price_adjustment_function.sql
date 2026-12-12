-- ============================================================
-- MOD-03 — Formação de preços
-- Persistência transacional do reajuste em lote (RN-030).
-- Sem regra de negócio: recebe os valores já calculados pelo app.
-- ============================================================

create or replace function public.apply_price_adjustment(
  p_adjustment jsonb,
  p_items jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_adjustment_id uuid;
  v_item jsonb;
begin
  insert into public.price_adjustments (
    description,
    scope,
    category_id,
    discount_type,
    value,
    reason,
    calculation_mode,
    applied_by
  )
  values (
    (p_adjustment->>'description')::varchar(200),
    (p_adjustment->>'scope')::varchar(30),
    nullif(p_adjustment->>'category_id', '')::uuid,
    (p_adjustment->>'discount_type')::public.discount_type,
    (p_adjustment->>'value')::numeric(15, 3),
    nullif(p_adjustment->>'reason', '')::text,
    (p_adjustment->>'calculation_mode')::public.price_adjustment_calculation,
    (p_adjustment->>'applied_by')::uuid
  )
  returning id into v_adjustment_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    insert into public.price_adjustment_items (
      adjustment_id,
      variant_id,
      old_sale_price,
      new_sale_price,
      old_min_price,
      new_min_price
    )
    values (
      v_adjustment_id,
      (v_item->>'variant_id')::uuid,
      (v_item->>'old_sale_price')::numeric(15, 2),
      (v_item->>'new_sale_price')::numeric(15, 2),
      (v_item->>'old_min_price')::numeric(15, 2),
      (v_item->>'new_min_price')::numeric(15, 2)
    );

    update public.product_variants
    set
      sale_price = (v_item->>'new_sale_price')::numeric(15, 2),
      min_price = (v_item->>'new_min_price')::numeric(15, 2),
      suggested_price = (v_item->>'suggested_price')::numeric(15, 2),
      updated_at = now()
    where id = (v_item->>'variant_id')::uuid;

    insert into public.product_price_history (
      variant_id,
      purchase_cost,
      additional_cost,
      tax_rate,
      margin_percent,
      markup_percent,
      suggested_price,
      sale_price,
      min_price,
      source,
      price_adjustment_id,
      changed_by,
      pricing_mode,
      effective_at
    )
    values (
      (v_item->>'variant_id')::uuid,
      (v_item->>'purchase_cost')::numeric(15, 2),
      (v_item->>'additional_cost')::numeric(15, 2),
      (v_item->>'tax_rate')::numeric(7, 3),
      (v_item->>'margin_percent')::numeric(7, 3),
      (v_item->>'markup_percent')::numeric(7, 3),
      (v_item->>'suggested_price')::numeric(15, 2),
      (v_item->>'new_sale_price')::numeric(15, 2),
      (v_item->>'new_min_price')::numeric(15, 2),
      'adjustment',
      v_adjustment_id,
      (p_adjustment->>'applied_by')::uuid,
      (v_item->>'pricing_mode')::public.pricing_mode,
      now()
    );
  end loop;

  return v_adjustment_id;
end;
$$;

revoke execute on function public.apply_price_adjustment(jsonb, jsonb) from public;
revoke execute on function public.apply_price_adjustment(jsonb, jsonb) from anon;
grant execute on function public.apply_price_adjustment(jsonb, jsonb) to authenticated;
