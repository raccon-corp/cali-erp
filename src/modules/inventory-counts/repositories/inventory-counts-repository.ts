import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import { callRpc } from "@/infra/rpc"
import type { Json } from "@/infra/supabase/database.types"
import type { Result } from "@/lib/result"
import type {
  InventoryCountDetail,
  InventoryCountEntry,
  InventoryCountItem,
  InventoryCountListItem,
} from "@/modules/inventory-counts/schemas/inventory-count"

type CountRow = {
  id: string
  code: string
  location_id: string | null
  type: "full" | "partial"
  status: "draft" | "counting" | "review" | "approved" | "cancelled"
  blind_count: boolean
  started_at: string | null
  completed_at: string | null
  approved_at: string | null
  notes: string | null
  created_at: string
}

type CountListRow = CountRow & {
  stock_locations: { name: string } | null
  inventory_count_items: { counted_quantity: number | null }[]
}

type VariantInfo = {
  id: string
  sku: string
  color: string | null
  size: string | null
  model: string | null
  product_id: string
  products: { id: string; code: string; name: string }
}

type CountItemRow = {
  id: string
  variant_id: string
  expected_quantity: number
  counted_quantity: number | null
  divergence: number | null
  product_variants: VariantInfo
}

type CountEntryRow = {
  id: string
  variant_id: string
  quantity: number
  counted_at: string
  notes: string | null
  product_variants: VariantInfo
}

type CountDetailRow = CountRow & {
  stock_locations: { name: string } | null
  inventory_count_items: CountItemRow[]
  inventory_count_entries: CountEntryRow[]
}

function joinAttributes(
  color: string | null,
  size: string | null,
  model: string | null,
): string {
  return [color, size, model].filter(Boolean).join(" · ") || "—"
}

const LIST_SELECT =
  "id, code, location_id, type, status, blind_count, started_at, completed_at, approved_at, notes, created_at, stock_locations(name), inventory_count_items(counted_quantity)"

const DETAIL_SELECT =
  "id, code, location_id, type, status, blind_count, started_at, completed_at, approved_at, notes, created_at, stock_locations(name), inventory_count_items(*, product_variants!inner(id, sku, color, size, model, product_id, products!inner(id, code, name))), inventory_count_entries(*, product_variants!inner(id, sku, color, size, model, product_id, products!inner(id, code, name)))"

export type ListInventoryCountsParams = {
  status: "all" | "draft" | "counting" | "review" | "approved" | "cancelled"
  locationId: string | null
  page: number
  pageSize: number
}

export type CountItemRecord = {
  countItemId: string
  variantId: string
  quantity: number
  expectedQuantity: number
}

export class InventoryCountsRepository {
  async nextCode(): Promise<{ data: string | null; error: PostgrestError | null }> {
    const { data, error } = await supabase.rpc("next_code", {
      p_entity: "inventory_count",
      p_prefix: "INV-",
    })

    return { data: typeof data === "string" ? data : null, error }
  }

  async list(
    params: ListInventoryCountsParams,
  ): Promise<{
    data: InventoryCountListItem[]
    total: number
    error: PostgrestError | null
  }> {
    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    let query = supabase
      .from("inventory_counts")
      .select(LIST_SELECT, { count: "exact" })

    if (params.status !== "all") {
      query = query.eq("status", params.status)
    }
    if (params.locationId) {
      query = query.eq("location_id", params.locationId)
    }

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, to)

    const rows = (data ?? []) as unknown as CountListRow[]

    return {
      data: rows.map((row) => {
        const items = row.inventory_count_items ?? []
        const countedCount = items.filter(
          (item) => item.counted_quantity !== null,
        ).length

        return {
          id: row.id,
          code: row.code,
          status: row.status,
          type: row.type,
          locationId: row.location_id,
          locationName: row.stock_locations?.name ?? null,
          createdAt: row.created_at,
          itemsCount: items.length,
          countedCount,
        } satisfies InventoryCountListItem
      }),
      total: count ?? 0,
      error,
    }
  }

  async findById(
    id: string,
  ): Promise<{
    data: InventoryCountDetail | null
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("inventory_counts")
      .select(DETAIL_SELECT)
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    const row = data as unknown as CountDetailRow

    const items: InventoryCountItem[] = (row.inventory_count_items ?? []).map(
      (item) => ({
        id: item.id,
        variantId: item.variant_id,
        productName: item.product_variants.products.name,
        productCode: item.product_variants.products.code,
        sku: item.product_variants.sku,
        attributes: joinAttributes(
          item.product_variants.color,
          item.product_variants.size,
          item.product_variants.model,
        ),
        expectedQuantity: item.expected_quantity,
        countedQuantity: item.counted_quantity,
        divergence: item.divergence,
      }),
    )

    const entries: InventoryCountEntry[] = (row.inventory_count_entries ?? [])
      .map((entry) => ({
        id: entry.id,
        variantId: entry.variant_id,
        productName: entry.product_variants.products.name,
        productCode: entry.product_variants.products.code,
        sku: entry.product_variants.sku,
        attributes: joinAttributes(
          entry.product_variants.color,
          entry.product_variants.size,
          entry.product_variants.model,
        ),
        quantity: entry.quantity,
        countedAt: entry.counted_at,
        notes: entry.notes,
      }))
      .sort((a, b) => a.countedAt.localeCompare(b.countedAt))

    return {
      data: {
        id: row.id,
        code: row.code,
        status: row.status,
        type: row.type,
        blindCount: row.blind_count,
        locationId: row.location_id,
        locationName: row.stock_locations?.name ?? null,
        notes: row.notes,
        createdAt: row.created_at,
        startedAt: row.started_at,
        completedAt: row.completed_at,
        approvedAt: row.approved_at,
        items,
        entries,
      },
      error: null,
    }
  }

  async findStatus(
    id: string,
  ): Promise<{ data: string | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("inventory_counts")
      .select("status")
      .eq("id", id)
      .maybeSingle()

    return { data: data?.status ?? null, error }
  }

  async create(
    count: {
      code: string
      location_id: string | null
      type: "full" | "partial"
      status: "draft" | "counting" | "review" | "approved" | "cancelled"
      blind_count: boolean
      notes: string | null
      created_by: string | null
    },
    items: { variant_id: string; expected_quantity: number }[],
  ): Promise<{
    data: { id: string; code: string } | null
    error: PostgrestError | null
  }> {
    const { data: created, error: createError } = await supabase
      .from("inventory_counts")
      .insert(count)
      .select("id, code")
      .single()

    if (createError || !created) {
      return { data: null, error: createError }
    }

    if (items.length > 0) {
      const { error: itemsError } = await supabase
        .from("inventory_count_items")
        .insert(
          items.map((item) => ({ ...item, count_id: created.id })),
        )

      if (itemsError) {
        await supabase
          .from("inventory_counts")
          .delete()
          .eq("id", created.id)
        return { data: null, error: itemsError }
      }
    }

    return { data: { id: created.id, code: created.code }, error: null }
  }

  async update(
    id: string,
    patch: {
      status?: "draft" | "counting" | "review" | "approved" | "cancelled"
      started_at?: string | null
      completed_at?: string | null
      blind_count?: boolean
      notes?: string | null
    },
  ): Promise<{ error: PostgrestError | null }> {
    const { error } = await supabase
      .from("inventory_counts")
      .update(patch)
      .eq("id", id)

    return { error }
  }

  async recordEntries(
    countId: string,
    entries: CountItemRecord[],
    actorId: string | null,
    notes: string | null,
  ): Promise<{ error: PostgrestError | null }> {
    for (const entry of entries) {
      const { error: insertError } = await supabase
        .from("inventory_count_entries")
        .insert({
          count_id: countId,
          variant_id: entry.variantId,
          quantity: entry.quantity,
          counted_by: actorId,
          notes,
        })

      if (insertError) {
        return { error: insertError }
      }

      const { error: updateError } = await supabase
        .from("inventory_count_items")
        .update({
          counted_quantity: entry.quantity,
          divergence: entry.quantity - entry.expectedQuantity,
          counted_by: actorId,
          counted_at: new Date().toISOString(),
        })
        .eq("id", entry.countItemId)

      if (updateError) {
        return { error: updateError }
      }
    }

    return { error: null }
  }

  async approve(
    payload: Json,
  ): Promise<Result<{ countId: string }>> {
    const result = await callRpc<{ count_id?: string }>(
      "approve_inventory_count",
      payload,
    )

    if (result.error) {
      return result
    }

    return {
      error: false,
      data: { countId: result.data.count_id ?? "" },
    }
  }

  async listStockItems(
    locationId: string,
    variantIds: string[] | null,
  ): Promise<{
    data: { variant_id: string; quantity: number }[]
    error: PostgrestError | null
  }> {
    let query = supabase
      .from("stock_items")
      .select("variant_id, quantity")
      .eq("location_id", locationId)

    if (variantIds && variantIds.length > 0) {
      query = query.in("variant_id", variantIds)
    }

    const { data, error } = await query

    return {
      data: (data ?? []).map((row) => ({
        variant_id: row.variant_id,
        quantity: row.quantity,
      })),
      error,
    }
  }
}
