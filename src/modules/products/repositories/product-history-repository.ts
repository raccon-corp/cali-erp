import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { Tables } from "@/infra/supabase/database.types"

type PriceHistoryRow = Tables<"product_price_history">
type StockMovementRow = Tables<"stock_movements">

export type PriceHistoryWithVariant = PriceHistoryRow & {
  product_variants: { product_id: string; sku: string }
}

export type StockMovementWithVariant = StockMovementRow & {
  product_variants: { product_id: string; sku: string }
}

export class ProductHistoryRepository {
  async listPriceHistory(
    productId: string,
  ): Promise<{
    data: PriceHistoryWithVariant[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("product_price_history")
      .select("*, product_variants!inner(product_id, sku)")
      .eq("product_variants.product_id", productId)
      .order("effective_at", { ascending: false })

    return {
      data: (data ?? []) as unknown as PriceHistoryWithVariant[],
      error,
    }
  }

  async listStockMovements(
    productId: string,
  ): Promise<{
    data: StockMovementWithVariant[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("stock_movements")
      .select("*, product_variants!inner(product_id, sku)")
      .eq("product_variants.product_id", productId)
      .order("movement_date", { ascending: false })

    return {
      data: (data ?? []) as unknown as StockMovementWithVariant[],
      error,
    }
  }
}
