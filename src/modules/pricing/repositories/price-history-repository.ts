import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
} from "@/infra/supabase/database.types"
import type { PriceHistoryEntry } from "@/modules/pricing/schemas/price-history"

type PriceHistoryRow = Tables<"product_price_history"> & {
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

export class PriceHistoryRepository {
  async listByVariant(
    variantId: string,
  ): Promise<{ data: PriceHistoryEntry[]; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("product_price_history")
      .select(
        "id, variant_id, purchase_cost, additional_cost, tax_rate, margin_percent, markup_percent, suggested_price, sale_price, min_price, pricing_mode, source, changed_by, effective_at, product_variants(sku, color, size, model, products(name))",
      )
      .eq("variant_id", variantId)
      .order("effective_at", { ascending: false })

    const rows = (data ?? []) as unknown as PriceHistoryRow[]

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
        purchaseCost: row.purchase_cost,
        additionalCost: row.additional_cost,
        taxRate: row.tax_rate,
        marginPercent: row.margin_percent,
        markupPercent: row.markup_percent,
        suggestedPrice: row.suggested_price,
        salePrice: row.sale_price,
        minPrice: row.min_price,
        pricingMode: row.pricing_mode ?? "margin",
        source: row.source,
        changedByName: null,
        effectiveAt: row.effective_at,
      })),
      error,
    }
  }

  async create(
    entry: TablesInsert<"product_price_history">,
  ): Promise<{ error: PostgrestError | null }> {
    const { error } = await supabase.from("product_price_history").insert(entry)

    return { error }
  }
}
