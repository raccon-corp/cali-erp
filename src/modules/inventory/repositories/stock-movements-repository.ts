import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { Tables, TablesInsert } from "@/infra/supabase/database.types"
import { findVariantIdsBySearch } from "@/modules/inventory/repositories/stock-variant-lookup"
import type { StockMovement } from "@/modules/inventory/schemas/stock-movement"

export type ListMovementsParams = {
  search: string
  locationId: string | null
  type: string | null
  origin: string | null
  dateFrom: string | null
  dateTo: string | null
  variantId: string | null
  page: number
  pageSize: number
}

export type MovementRow = Tables<"stock_movements">

type MovementJoinRow = MovementRow & {
  product_variants: {
    sku: string
    barcode: string | null
    color: string | null
    size: string | null
    model: string | null
    product_id: string
    products: { id: string; code: string; name: string }
  }
  stock_locations: { id: string; name: string }
}

const MOVEMENT_SELECT =
  "*, product_variants!inner(id, sku, barcode, color, size, model, product_id, products!inner(id, code, name)), stock_locations!inner(id, name)"

function joinAttributes(
  color: string | null,
  size: string | null,
  model: string | null,
): string {
  return [color, size, model].filter(Boolean).join(" · ") || "—"
}

export class StockMovementsRepository {
  async list(
    params: ListMovementsParams,
  ): Promise<{ data: StockMovement[]; total: number; error: PostgrestError | null }> {
    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    const term = params.search.trim()
    let variantFilter: string[] | null = null

    if (term) {
      const { ids, error } = await findVariantIdsBySearch(term)

      if (error) {
        return { data: [], total: 0, error }
      }

      variantFilter = ids

      if (variantFilter.length === 0) {
        return { data: [], total: 0, error: null }
      }
    }

    let query = supabase.from("stock_movements").select(MOVEMENT_SELECT, {
      count: "exact",
    })

    if (variantFilter) {
      query = query.in("variant_id", variantFilter)
    }

    if (params.variantId) {
      query = query.eq("variant_id", params.variantId)
    }

    if (params.locationId) {
      query = query.eq("location_id", params.locationId)
    }

    if (params.type) {
      query = query.eq("type", params.type as Tables<"stock_movements">["type"])
    }

    if (params.origin) {
      query = query.eq("origin", params.origin as Tables<"stock_movements">["origin"])
    }

    if (params.dateFrom) {
      query = query.gte("movement_date", params.dateFrom)
    }

    if (params.dateTo) {
      query = query.lte("movement_date", params.dateTo)
    }

    const { data, error, count } = await query
      .order("movement_date", { ascending: false })
      .order("id", { ascending: false })
      .range(from, to)

    if (error) {
      return { data: [], total: 0, error }
    }

    const rows = (data ?? []) as unknown as MovementJoinRow[]
    const ids = rows.map((row) => row.id)
    const reversalIds = await this.findReversalIds(ids)

    return {
      data: rows.map((row) => toStockMovement(row, reversalIds.has(row.id))),
      total: count ?? 0,
      error: null,
    }
  }

  async findById(
    id: string,
  ): Promise<{ data: MovementRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("stock_movements")
      .select("*")
      .eq("id", id)
      .maybeSingle()

    return { data, error }
  }

  async hasReversal(movementId: string): Promise<boolean> {
    const { data } = await supabase
      .from("stock_movements")
      .select("id")
      .eq("related_movement_id", movementId)
      .limit(1)

    return (data ?? []).length > 0
  }

  async insert(
    input: TablesInsert<"stock_movements">,
  ): Promise<{ data: MovementRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("stock_movements")
      .insert(input)
      .select("*")
      .single()

    return { data, error }
  }

  private async findReversalIds(
    movementIds: string[],
  ): Promise<Set<string>> {
    if (movementIds.length === 0) {
      return new Set()
    }

    const { data } = await supabase
      .from("stock_movements")
      .select("related_movement_id")
      .in("related_movement_id", movementIds)

    return new Set(
      (data ?? [])
        .map((row) => row.related_movement_id)
        .filter((id): id is string => Boolean(id)),
    )
  }
}

function toStockMovement(row: MovementJoinRow, reversed: boolean): StockMovement {
  const variant = row.product_variants

  return {
    id: row.id,
    variantId: row.variant_id,
    productId: variant.product_id,
    productName: variant.products.name,
    productCode: variant.products.code,
    sku: variant.sku,
    attributes: joinAttributes(variant.color, variant.size, variant.model),
    locationId: row.location_id,
    locationName: row.stock_locations.name,
    type: row.type,
    direction: row.direction === -1 ? -1 : 1,
    quantity: row.quantity,
    unitCost: row.unit_cost,
    totalCost: row.total_cost,
    balanceQuantity: row.balance_quantity,
    balanceAverageCost: row.balance_average_cost,
    movementDate: row.movement_date,
    origin: row.origin,
    originId: row.origin_id,
    stockTransferId: row.stock_transfer_id,
    relatedMovementId: row.related_movement_id,
    reason: row.reason,
    reversed,
    createdAt: row.created_at,
  }
}
