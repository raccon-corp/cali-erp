import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import { roundCurrency, roundQuantity } from "@/modules/inventory/lib/stock-calculator"
import { findVariantIdsBySearch } from "@/modules/inventory/repositories/stock-variant-lookup"
import type { StockPosition } from "@/modules/inventory/schemas/stock-position"

export type StockItemRow = Tables<"stock_items">

export type ListPositionsParams = {
  search: string
  locationId: string | null
  categoryId: string | null
  status: "all" | "below_min" | "zero"
  activeOnly: boolean
  page: number
  pageSize: number
}

type PositionVariantRow = {
  id: string
  sku: string
  barcode: string | null
  color: string | null
  size: string | null
  model: string | null
  min_stock: number
  is_active: boolean
  product_id: string
  products: {
    id: string
    code: string
    name: string
    category_id: string | null
    is_active: boolean
    product_categories: { name: string } | null
  }
}

type PositionLocationRow = {
  id: string
  name: string
  kind: string
  is_active: boolean
}

type PositionRow = StockItemRow & {
  product_variants: PositionVariantRow
  stock_locations: PositionLocationRow
}

export type SummaryRow = {
  variant_id: string
  quantity: number
  reserved_quantity: number
  total_value: number
  product_variants: { min_stock: number }
}

type VariantSummaryRow = {
  id: string
  min_stock: number
  stock_items: { quantity: number }[]
}

export type VariantStockSummary = {
  quantity: number
  minStock: number
}

const POSITION_SELECT =
  "*, product_variants!inner(id, sku, barcode, color, size, model, min_stock, is_active, product_id, products!inner(id, code, name, category_id, is_active, product_categories(name))), stock_locations!inner(id, name, kind, is_active)"

const ENSURE_CHUNK_SIZE = 500

function joinAttributes(
  color: string | null,
  size: string | null,
  model: string | null,
): string {
  return [color, size, model].filter(Boolean).join(" · ") || "—"
}

function toStockPosition(
  row: PositionRow,
  variantTotalQuantity: number = row.quantity,
): StockPosition {
  const variant = row.product_variants
  const product = variant.products
  const location = row.stock_locations

  const totalQuantity = roundQuantity(variantTotalQuantity)

  return {
    id: row.id,
    variantId: row.variant_id,
    productId: product.id,
    productName: product.name,
    productCode: product.code,
    categoryId: product.category_id,
    categoryName: product.product_categories?.name ?? null,
    sku: variant.sku,
    barcode: variant.barcode,
    attributes: joinAttributes(variant.color, variant.size, variant.model),
    locationId: location.id,
    locationName: location.name,
    locationKind: location.kind,
    productActive: product.is_active,
    variantActive: variant.is_active,
    quantity: row.quantity,
    reservedQuantity: row.reserved_quantity,
    availableQuantity: roundQuantity(row.quantity - row.reserved_quantity),
    averageCost: row.average_cost,
    totalValue: row.total_value,
    minStock: variant.min_stock,
    belowMinimum: variant.min_stock > 0 && totalQuantity < variant.min_stock,
    updatedAt: row.updated_at,
  }
}

export class StockItemsRepository {
  private async resolveVariantIds(
    search: string,
    categoryId: string | null,
  ): Promise<{ ids: string[] | null; error: PostgrestError | null }> {
    const term = search.trim()
    let ids: string[] | null = null

    if (categoryId) {
      const { data: products, error } = await supabase
        .from("products")
        .select("id")
        .eq("category_id", categoryId)

      if (error) {
        return { ids: null, error }
      }

      const productIds = (products ?? []).map((product) => product.id)

      if (productIds.length === 0) {
        return { ids: [], error: null }
      }

      const { data: variants, error: variantsError } = await supabase
        .from("product_variants")
        .select("id")
        .in("product_id", productIds)

      if (variantsError) {
        return { ids: null, error: variantsError }
      }

      ids = (variants ?? []).map((variant) => variant.id)

      if (ids.length === 0) {
        return { ids: [], error: null }
      }
    }

    if (term) {
      const { ids: searchIds, error } = await findVariantIdsBySearch(term)

      if (error) {
        return { ids: null, error }
      }

      if (ids === null) {
        ids = searchIds
      } else {
        ids = ids.filter((id) => searchIds.includes(id))
      }
    }

    return { ids, error: null }
  }

  async listPositions(
    params: ListPositionsParams,
  ): Promise<{
    data: StockPosition[]
    total: number
    error: PostgrestError | null
  }> {
    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    const resolved = await this.resolveVariantIds(
      params.search,
      params.categoryId,
    )

    if (resolved.error) {
      return { data: [], total: 0, error: resolved.error }
    }

    if (resolved.ids && resolved.ids.length === 0) {
      return { data: [], total: 0, error: null }
    }

    let query = supabase
      .from("stock_items")
      .select(POSITION_SELECT, { count: "exact" })

    if (params.status === "below_min") {
      const summaries = await this.loadVariantSummaries(
        resolved.ids,
        params.activeOnly,
      )
      const belowMinIds = Array.from(summaries.entries())
        .filter(([, summary]) => summary.minStock > 0 && summary.quantity < summary.minStock)
        .map(([variantId]) => variantId)

      if (belowMinIds.length === 0) {
        return { data: [], total: 0, error: null }
      }

      query = query.in("variant_id", belowMinIds)
    } else if (resolved.ids) {
      query = query.in("variant_id", resolved.ids)
    }

    if (params.locationId) {
      query = query.eq("location_id", params.locationId)
    }

    if (params.activeOnly) {
      query = query.eq("product_variants.is_active", true)
    }

    if (params.status === "zero") {
      query = query.eq("quantity", 0)
    }

    const { data, error, count } = await query
      .order("id", { ascending: true })
      .range(from, to)

    const rows = (data ?? []) as unknown as PositionRow[]

    const pageVariantIds = Array.from(
      new Set(rows.map((row) => row.variant_id)),
    )
    const pageSummaries = await this.loadVariantSummaries(pageVariantIds)

    return {
      data: rows.map((row) =>
        toStockPosition(row, pageSummaries.get(row.variant_id)?.quantity),
      ),
      total: count ?? 0,
      error,
    }
  }

  /**
   * Agrega o saldo e o estoque mínimo por variação somando todos os locais.
   * O estoque mínimo é uma configuração da variação, portanto a regra de
   * "abaixo do mínimo" deve considerar o saldo consolidado e não cada linha
   * de `stock_items` (variação × local) isoladamente.
   */
  async loadVariantSummaries(
    variantIds: string[] | null,
    activeOnly = false,
  ): Promise<Map<string, VariantStockSummary>> {
    let query = supabase
      .from("product_variants")
      .select("id, min_stock, stock_items(quantity)")

    if (variantIds) {
      query = query.in("id", variantIds)
    }

    if (activeOnly) {
      query = query.eq("is_active", true)
    }

    const { data } = await query
    const rows = (data ?? []) as unknown as VariantSummaryRow[]

    const summaries = new Map<string, VariantStockSummary>()

    for (const row of rows) {
      const quantity = roundQuantity(
        (row.stock_items ?? []).reduce((sum, item) => sum + item.quantity, 0),
      )

      summaries.set(row.id, {
        quantity,
        minStock: row.min_stock,
      })
    }

    return summaries
  }

  async getSummaryRows(): Promise<{
    data: SummaryRow[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("stock_items")
      .select(
        "variant_id, quantity, reserved_quantity, total_value, product_variants!inner(min_stock)",
      )

    return { data: (data ?? []) as unknown as SummaryRow[], error }
  }

  async findByVariantAndLocation(
    variantId: string,
    locationId: string,
  ): Promise<{ data: StockItemRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("stock_items")
      .select("*")
      .eq("variant_id", variantId)
      .eq("location_id", locationId)
      .maybeSingle()

    return { data, error }
  }

  async findOrCreate(
    variantId: string,
    locationId: string,
  ): Promise<{ data: StockItemRow | null; error: PostgrestError | null }> {
    const found = await this.findByVariantAndLocation(variantId, locationId)

    if (found.error || found.data) {
      return found
    }

    const { error } = await supabase.from("stock_items").upsert(
      { variant_id: variantId, location_id: locationId, quantity: 0 },
      { onConflict: "variant_id,location_id", ignoreDuplicates: true },
    )

    if (error) {
      return { data: null, error }
    }

    return this.findByVariantAndLocation(variantId, locationId)
  }

  async updateWithVersion(
    id: string,
    expectedQuantity: number,
    expectedReserved: number,
    patch: TablesUpdate<"stock_items">,
  ): Promise<{
    data: StockItemRow | null
    error: PostgrestError | null
    conflict: boolean
  }> {
    const { data, error } = await supabase
      .from("stock_items")
      .update(patch)
      .eq("id", id)
      .eq("quantity", expectedQuantity)
      .eq("reserved_quantity", expectedReserved)
      .select("*")
      .maybeSingle()

    if (error) {
      return { data: null, error, conflict: false }
    }

    if (!data) {
      return { data: null, error: null, conflict: true }
    }

    return { data, error: null, conflict: false }
  }

  async sumQuantityAndReservedByLocation(
    locationId: string,
  ): Promise<{
    data: { quantity: number; reservedQuantity: number }
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("stock_items")
      .select("quantity, reserved_quantity")
      .eq("location_id", locationId)

    const quantity = (data ?? []).reduce((sum, row) => sum + row.quantity, 0)
    const reservedQuantity = (data ?? []).reduce(
      (sum, row) => sum + row.reserved_quantity,
      0,
    )

    return {
      data: { quantity: roundQuantity(quantity), reservedQuantity },
      error,
    }
  }

  private async upsertCombinations(
    variantIds: string[],
    locationIds: string[],
  ): Promise<{ error: PostgrestError | null }> {
    const rows: TablesInsert<"stock_items">[] = []

    for (const variantId of variantIds) {
      for (const locationId of locationIds) {
        rows.push({ variant_id: variantId, location_id: locationId })
      }
    }

    for (let i = 0; i < rows.length; i += ENSURE_CHUNK_SIZE) {
      const chunk = rows.slice(i, i + ENSURE_CHUNK_SIZE)
      const { error } = await supabase.from("stock_items").upsert(chunk, {
        onConflict: "variant_id,location_id",
        ignoreDuplicates: true,
      })

      if (error) {
        return { error }
      }
    }

    return { error: null }
  }

  async ensureForVariants(
    variantIds: string[],
  ): Promise<{ error: PostgrestError | null }> {
    if (variantIds.length === 0) {
      return { error: null }
    }

    const { data: locations, error } = await supabase
      .from("stock_locations")
      .select("id")

    if (error) {
      return { error }
    }

    const locationIds = (locations ?? []).map((location) => location.id)

    if (locationIds.length === 0) {
      return { error: null }
    }

    return this.upsertCombinations(variantIds, locationIds)
  }

  async ensureForLocation(
    locationId: string,
  ): Promise<{ error: PostgrestError | null }> {
    const { data: variants, error } = await supabase
      .from("product_variants")
      .select("id")

    if (error) {
      return { error }
    }

    const variantIds = (variants ?? []).map((variant) => variant.id)

    return this.upsertCombinations(variantIds, [locationId])
  }

  async deleteByLocation(
    locationId: string,
  ): Promise<{ error: PostgrestError | null }> {
    const { error } = await supabase
      .from("stock_items")
      .delete()
      .eq("location_id", locationId)

    return { error }
  }

  async deleteByVariants(
    variantIds: string[],
  ): Promise<{ error: PostgrestError | null }> {
    if (variantIds.length === 0) {
      return { error: null }
    }

    const { error } = await supabase
      .from("stock_items")
      .delete()
      .in("variant_id", variantIds)

    return { error }
  }

  async updateState(
    id: string,
    state: {
      quantity: number
      reservedQuantity: number
      averageCost: number
      totalValue: number
    },
  ): Promise<{ error: PostgrestError | null }> {
    const { error } = await supabase
      .from("stock_items")
      .update({
        quantity: roundQuantity(state.quantity),
        reserved_quantity: roundQuantity(state.reservedQuantity),
        average_cost: roundCurrency(state.averageCost),
        total_value: roundCurrency(state.totalValue),
      })
      .eq("id", id)

    return { error }
  }
}
