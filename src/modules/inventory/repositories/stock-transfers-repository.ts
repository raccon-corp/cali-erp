import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { Tables, TablesInsert } from "@/infra/supabase/database.types"
import type {
  StockTransfer,
  StockTransferDetail,
  StockTransferItem,
} from "@/modules/inventory/schemas/stock-transfer"

export type ListTransfersParams = {
  locationId: string | null
  status: string | null
  page: number
  pageSize: number
}

type TransferRow = Tables<"stock_transfers">

type TransferItemRow = {
  id: string
  variant_id: string
  quantity: number
  unit_cost: number
  total_cost: number
  product_variants: {
    sku: string
    color: string | null
    size: string | null
    model: string | null
    products: { name: string; code: string } | null
  } | null
}

type TransferJoinRow = TransferRow & {
  from_location: { id: string; name: string } | null
  to_location: { id: string; name: string } | null
  stock_transfer_items: TransferItemRow[]
}

const TRANSFER_SELECT =
  "*, stock_transfer_items(id, variant_id, quantity, unit_cost, total_cost, product_variants(sku, color, size, model, products(name, code))), from_location:stock_locations!stock_transfers_from_location_id_fkey(id, name), to_location:stock_locations!stock_transfers_to_location_id_fkey(id, name)"

function joinAttributes(
  color: string | null,
  size: string | null,
  model: string | null,
): string {
  return [color, size, model].filter(Boolean).join(" · ") || "—"
}

function toStockTransfer(row: TransferJoinRow): StockTransfer {
  const items = row.stock_transfer_items ?? []

  return {
    id: row.id,
    code: row.code,
    fromLocationId: row.from_location_id,
    fromLocationName: row.from_location?.name ?? "—",
    toLocationId: row.to_location_id,
    toLocationName: row.to_location?.name ?? "—",
    status: row.status,
    notes: row.notes,
    itemsCount: items.length,
    totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
    totalCost: items.reduce((sum, item) => sum + item.total_cost, 0),
    createdAt: row.created_at,
    completedAt: row.completed_at,
  }
}

function toStockTransferItem(row: TransferItemRow): StockTransferItem {
  return {
    id: row.id,
    variantId: row.variant_id,
    productName: row.product_variants?.products?.name ?? "",
    productCode: row.product_variants?.products?.code ?? "",
    sku: row.product_variants?.sku ?? "",
    attributes: joinAttributes(
      row.product_variants?.color ?? null,
      row.product_variants?.size ?? null,
      row.product_variants?.model ?? null,
    ),
    quantity: row.quantity,
    unitCost: row.unit_cost,
    totalCost: row.total_cost,
  }
}

export class StockTransfersRepository {
  async list(
    params: ListTransfersParams,
  ): Promise<{
    data: StockTransfer[]
    total: number
    error: PostgrestError | null
  }> {
    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    let query = supabase.from("stock_transfers").select(TRANSFER_SELECT, {
      count: "exact",
    })

    if (params.locationId) {
      query = query.or(
        `from_location_id.eq.${params.locationId},to_location_id.eq.${params.locationId}`,
      )
    }

    if (params.status) {
      query = query.eq("status", params.status as Tables<"stock_transfers">["status"])
    }

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, to)

    if (error) {
      return { data: [], total: 0, error }
    }

    const rows = (data ?? []) as unknown as TransferJoinRow[]

    return {
      data: rows.map(toStockTransfer),
      total: count ?? 0,
      error: null,
    }
  }

  async findDetail(
    id: string,
  ): Promise<{ data: StockTransferDetail | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("stock_transfers")
      .select(TRANSFER_SELECT)
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    const row = data as unknown as TransferJoinRow
    const base = toStockTransfer(row)

    return {
      data: {
        ...base,
        items: (row.stock_transfer_items ?? []).map(toStockTransferItem),
      },
      error: null,
    }
  }

  async createHeader(
    input: TablesInsert<"stock_transfers">,
  ): Promise<{ data: TransferRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("stock_transfers")
      .insert(input)
      .select("*")
      .single()

    return { data, error }
  }

  async createItems(
    items: TablesInsert<"stock_transfer_items">[],
  ): Promise<{ error: PostgrestError | null }> {
    const { error } = await supabase.from("stock_transfer_items").insert(items)

    return { error }
  }

  async setStatus(
    id: string,
    status: Tables<"stock_transfers">["status"],
    completedAt: string | null,
  ): Promise<{ error: PostgrestError | null }> {
    const { error } = await supabase
      .from("stock_transfers")
      .update({ status, completed_at: completedAt })
      .eq("id", id)

    return { error }
  }
}
