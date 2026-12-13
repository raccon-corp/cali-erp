import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import { roundCurrency, roundQuantity } from "@/modules/inventory/lib/stock-calculator"
import { findVariantIdsBySearch } from "@/modules/inventory/repositories/stock-variant-lookup"
import type { StockVariantSearchResult } from "@/modules/inventory/schemas/stock-variant"

export type SearchStockVariantsParams = {
  search: string
  locationId: string | null
  limit: number
}

export type StockVariantInfo = {
  variantId: string
  sku: string
  barcode: string | null
  color: string | null
  size: string | null
  model: string | null
  productId: string
  productName: string
  productCode: string
  attributes: string
  isActive: boolean
  purchaseCost: number
  minStock: number
}

type VariantRow = {
  id: string
  sku: string
  barcode: string | null
  color: string | null
  size: string | null
  model: string | null
  is_active: boolean
  purchase_cost: number
  min_stock: number
  product_id: string
  products: { id: string; code: string; name: string }
}

type StockRow = {
  variant_id: string
  quantity: number
  reserved_quantity: number
  average_cost: number
}

function joinAttributes(
  color: string | null,
  size: string | null,
  model: string | null,
): string {
  return [color, size, model].filter(Boolean).join(" · ") || "—"
}

function toVariantInfo(row: VariantRow): StockVariantInfo {
  return {
    variantId: row.id,
    sku: row.sku,
    barcode: row.barcode,
    color: row.color,
    size: row.size,
    model: row.model,
    productId: row.product_id,
    productName: row.products.name,
    productCode: row.products.code,
    attributes: joinAttributes(row.color, row.size, row.model),
    isActive: row.is_active,
    purchaseCost: row.purchase_cost,
    minStock: row.min_stock,
  }
}

export class StockVariantsRepository {
  async search(
    params: SearchStockVariantsParams,
  ): Promise<{ data: StockVariantSearchResult[]; error: PostgrestError | null }> {
    const term = params.search.trim()

    let variantIds: string[] | null = null

    if (term) {
      const resolved = await findVariantIdsBySearch(term)

      if (resolved.error) {
        return { data: [], error: resolved.error }
      }

      variantIds = resolved.ids

      if (variantIds.length === 0) {
        return { data: [], error: null }
      }
    }

    let query = supabase
      .from("product_variants")
      .select(
        "id, sku, barcode, color, size, model, is_active, purchase_cost, min_stock, product_id, products!inner(id, code, name)",
      )

    if (variantIds) {
      query = query.in("id", variantIds)
    }

    const { data: variants, error } = await query
      .order("name", { referencedTable: "products", ascending: true })
      .limit(params.limit)

    if (error) {
      return { data: [], error }
    }

    const variantRows = (variants ?? []) as unknown as VariantRow[]
    const ids = variantRows.map((variant) => variant.id)

    const stockByVariant = await this.loadStockByVariant(ids, params.locationId)

    const data = variantRows.map((variant) => {
      const agg = stockByVariant.get(variant.id) ?? {
        quantity: 0,
        reservedQuantity: 0,
        averageCost: 0,
      }

      return {
        variantId: variant.id,
        productId: variant.product_id,
        productName: variant.products.name,
        productCode: variant.products.code,
        sku: variant.sku,
        barcode: variant.barcode,
        attributes: joinAttributes(variant.color, variant.size, variant.model),
        isActive: variant.is_active,
        purchaseCost: variant.purchase_cost,
        averageCost: agg.averageCost,
        quantity: agg.quantity,
        reservedQuantity: agg.reservedQuantity,
        minStock: variant.min_stock,
      } satisfies StockVariantSearchResult
    })

    return { data, error: null }
  }

  async findById(
    id: string,
  ): Promise<{ data: StockVariantInfo | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("product_variants")
      .select(
        "id, sku, barcode, color, size, model, is_active, purchase_cost, min_stock, product_id, products!inner(id, code, name)",
      )
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toVariantInfo(data as unknown as VariantRow), error: null }
  }

  async findManyByIds(
    ids: string[],
  ): Promise<{ data: StockVariantInfo[]; error: PostgrestError | null }> {
    if (ids.length === 0) {
      return { data: [], error: null }
    }

    const { data, error } = await supabase
      .from("product_variants")
      .select(
        "id, sku, barcode, color, size, model, is_active, purchase_cost, min_stock, product_id, products!inner(id, code, name)",
      )
      .in("id", ids)

    if (error) {
      return { data: [], error }
    }

    return {
      data: ((data ?? []) as unknown as VariantRow[]).map(toVariantInfo),
      error: null,
    }
  }

  private async loadStockByVariant(
    variantIds: string[],
    locationId: string | null,
  ): Promise<
    Map<string, { quantity: number; reservedQuantity: number; averageCost: number }>
  > {
    const map = new Map<
      string,
      { quantity: number; reservedQuantity: number; averageCost: number }
    >()

    if (variantIds.length === 0) {
      return map
    }

    let query = supabase
      .from("stock_items")
      .select("variant_id, quantity, reserved_quantity, average_cost")
      .in("variant_id", variantIds)

    if (locationId) {
      query = query.eq("location_id", locationId)
    }

    const { data } = await query

    const rows = (data ?? []) as unknown as StockRow[]

    type Agg = {
      quantity: number
      reservedQuantity: number
      totalValue: number
    }

    const aggs = new Map<string, Agg>()

    for (const row of rows) {
      const agg = aggs.get(row.variant_id) ?? {
        quantity: 0,
        reservedQuantity: 0,
        totalValue: 0,
      }

      agg.quantity += row.quantity
      agg.reservedQuantity += row.reserved_quantity
      agg.totalValue += row.quantity * row.average_cost

      aggs.set(row.variant_id, agg)
    }

    for (const [variantId, agg] of aggs) {
      map.set(variantId, {
        quantity: roundQuantity(agg.quantity),
        reservedQuantity: roundQuantity(agg.reservedQuantity),
        averageCost:
          agg.quantity > 0 ? roundCurrency(agg.totalValue / agg.quantity) : 0,
      })
    }

    return map
  }
}
