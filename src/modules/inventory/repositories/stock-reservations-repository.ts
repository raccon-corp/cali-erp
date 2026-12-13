import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { Tables } from "@/infra/supabase/database.types"
import { findVariantIdsBySearch } from "@/modules/inventory/repositories/stock-variant-lookup"
import type { StockReservation } from "@/modules/inventory/schemas/stock-reservation"

export type ListReservationsParams = {
  search: string
  locationId: string | null
  status: string | null
  page: number
  pageSize: number
}

type ReservationRow = Tables<"stock_reservations">

type ReservationJoinRow = ReservationRow & {
  stock_items: {
    variant_id: string
    location_id: string
    product_variants: {
      sku: string
      color: string | null
      size: string | null
      model: string | null
      products: { name: string; code: string } | null
    } | null
    stock_locations: { id: string; name: string }
  }
}

const RESERVATION_SELECT =
  "*, stock_items!inner(variant_id, location_id, product_variants(sku, color, size, model, products(name, code)), stock_locations(id, name))"

function joinAttributes(
  color: string | null,
  size: string | null,
  model: string | null,
): string {
  return [color, size, model].filter(Boolean).join(" · ") || "—"
}

function toStockReservation(row: ReservationJoinRow): StockReservation {
  const item = row.stock_items

  return {
    id: row.id,
    variantId: item.variant_id,
    productName: item.product_variants?.products?.name ?? "",
    productCode: item.product_variants?.products?.code ?? "",
    sku: item.product_variants?.sku ?? "",
    attributes: joinAttributes(
      item.product_variants?.color ?? null,
      item.product_variants?.size ?? null,
      item.product_variants?.model ?? null,
    ),
    locationId: item.location_id,
    locationName: item.stock_locations.name,
    quantity: row.quantity,
    status: row.status,
    origin: row.origin,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  }
}

export class StockReservationsRepository {
  async list(
    params: ListReservationsParams,
  ): Promise<{
    data: StockReservation[]
    total: number
    error: PostgrestError | null
  }> {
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

    let query = supabase.from("stock_reservations").select(RESERVATION_SELECT, {
      count: "exact",
    })

    if (variantFilter) {
      query = query.in("stock_items.variant_id", variantFilter)
    }

    if (params.locationId) {
      query = query.eq("stock_items.location_id", params.locationId)
    }

    if (params.status) {
      query = query.eq("status", params.status as Tables<"stock_reservations">["status"])
    }

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, to)

    if (error) {
      return { data: [], total: 0, error }
    }

    const rows = (data ?? []) as unknown as ReservationJoinRow[]

    return {
      data: rows.map(toStockReservation),
      total: count ?? 0,
      error: null,
    }
  }
}
