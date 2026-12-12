import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { Json } from "@/infra/supabase/database.types"
import type {
  PriceAdjustmentItem,
  PriceAdjustmentListItem,
} from "@/modules/pricing/schemas/price-history"

type AdjustmentListRow = {
  id: string
  description: string
  scope: string
  calculation_mode: "current_price" | "recalculate"
  discount_type: "percentage" | "value"
  value: number
  reason: string | null
  applied_by: string
  created_at: string
  product_categories: { name: string } | null
  price_adjustment_items: { count: number }[]
}

type AdjustmentItemRow = {
  id: string
  variant_id: string
  old_sale_price: number
  new_sale_price: number
  old_min_price: number
  new_min_price: number
  product_variants: {
    sku: string
    color: string | null
    size: string | null
    model: string | null
    products: { name: string } | null
  }
}

function joinAttributes(
  color: string | null,
  size: string | null,
  model: string | null,
): string {
  return [color, size, model].filter(Boolean).join(" · ") || "—"
}

export class PriceAdjustmentsRepository {
  async create(
    p_adjustment: Json,
    p_items: Json,
  ): Promise<{ data: string | null; error: PostgrestError | null }> {
    const { data, error } = await supabase.rpc("apply_price_adjustment", {
      p_adjustment,
      p_items,
    })

    return { data: (data as string | null) ?? null, error }
  }

  async list(): Promise<{
    data: PriceAdjustmentListItem[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("price_adjustments")
      .select("*, product_categories(name), price_adjustment_items(count)")
      .order("created_at", { ascending: false })

    const rows = (data ?? []) as unknown as AdjustmentListRow[]

    return {
      data: rows.map((row) => ({
        id: row.id,
        description: row.description,
        scope: row.scope,
        categoryName: row.product_categories?.name ?? null,
        calculationMode: row.calculation_mode,
        discountType: row.discount_type,
        value: row.value,
        reason: row.reason,
        appliedByName: null,
        itemsCount: row.price_adjustment_items?.[0]?.count ?? 0,
        createdAt: row.created_at,
      })),
      error,
    }
  }

  async findItems(
    adjustmentId: string,
  ): Promise<{
    data: PriceAdjustmentItem[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("price_adjustment_items")
      .select(
        "id, variant_id, old_sale_price, new_sale_price, old_min_price, new_min_price, product_variants(sku, color, size, model, products(name))",
      )
      .eq("adjustment_id", adjustmentId)

    const rows = (data ?? []) as unknown as AdjustmentItemRow[]

    return {
      data: rows.map((row) => ({
        id: row.id,
        variantId: row.variant_id,
        productName: row.product_variants?.products?.name ?? "",
        sku: row.product_variants?.sku ?? "",
        attributes: joinAttributes(
          row.product_variants?.color ?? null,
          row.product_variants?.size ?? null,
          row.product_variants?.model ?? null,
        ),
        oldSalePrice: row.old_sale_price,
        newSalePrice: row.new_sale_price,
        oldMinPrice: row.old_min_price,
        newMinPrice: row.new_min_price,
      })),
      error,
    }
  }
}
