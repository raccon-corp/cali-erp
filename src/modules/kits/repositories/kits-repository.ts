import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import { roundMoney, roundQuantity } from "@/lib/money"
import type {
  Kit,
  KitDetail,
  KitItem,
  KitListItem,
} from "@/modules/kits/schemas/kit"

type KitRow = Tables<"kits">

type KitItemRow = {
  id: string
  kit_id: string
  variant_id: string
  quantity: number
  product_variants: {
    id: string
    sku: string
    color: string | null
    size: string | null
    model: string | null
    product_id: string
    products: { id: string; code: string; name: string }
  }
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

function toKit(row: KitRow): Kit {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    salePrice: row.sale_price,
    minPrice: row.min_price,
    desiredMarginPercent: row.desired_margin_percent,
    markupPercent: row.markup_percent,
    pricingMode: row.pricing_mode,
    totalCost: row.total_cost,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function computeAvailableQuantity(
  items: { quantity: number; availableQuantity: number }[],
): number {
  if (items.length === 0) {
    return 0
  }

  return items.reduce(
    (min, item) =>
      Math.min(min, Math.floor(item.availableQuantity / item.quantity)),
    Number.POSITIVE_INFINITY,
  )
}

export type ListKitsParams = {
  search: string
  status: "all" | "active" | "inactive"
  page: number
  pageSize: number
}

export class KitsRepository {
  async nextCode(): Promise<{ data: string | null; error: PostgrestError | null }> {
    const { data, error } = await supabase.rpc("next_code", {
      p_entity: "kit",
      p_prefix: "KIT-",
    })

    return { data: typeof data === "string" ? data : null, error }
  }

  async list(params: ListKitsParams): Promise<{
    data: KitListItem[]
    total: number
    error: PostgrestError | null
  }> {
    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    let query = supabase
      .from("kits")
      .select("*, kit_items(count)", { count: "exact" })

    if (params.search.trim()) {
      const like = `%${params.search.trim()}%`
      query = query.or(`name.ilike.${like},code.ilike.${like}`)
    }
    if (params.status !== "all") {
      query = query.eq("is_active", params.status === "active")
    }

    const { data, error, count } = await query
      .order("name", { ascending: true })
      .range(from, to)

    if (error) {
      return { data: [], total: 0, error }
    }

    const rows = (data ?? []) as unknown as (KitRow & {
      kit_items: { count: number }[]
    })[]

    const items = rows.map((row) => ({
      ...toKit(row),
      itemsCount: row.kit_items?.[0]?.count ?? 0,
      availableQuantity: 0,
    }))

    const availability = await this.loadAvailability(rows.map((row) => row.id))

    for (const item of items) {
      item.availableQuantity = availability.get(item.id) ?? 0
    }

    return { data: items, total: count ?? 0, error: null }
  }

  async findById(id: string): Promise<{
    data: KitDetail | null
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("kits")
      .select("*")
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    const kit = toKit(data)

    const items = await this.loadItems(id)

    if (items.error) {
      return { data: null, error: items.error }
    }

    const availableQuantity = computeAvailableQuantity(
      items.data.map((item) => ({
        quantity: item.quantity,
        availableQuantity: item.availableQuantity,
      })),
    )

    return {
      data: { ...kit, items: items.data, availableQuantity },
      error: null,
    }
  }

  async listActive(): Promise<{
    data: { id: string; code: string; name: string; salePrice: number }[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("kits")
      .select("id, code, name, sale_price")
      .eq("is_active", true)
      .order("name", { ascending: true })

    if (error) {
      return { data: [], error }
    }

    return {
      data: (data ?? []).map((row) => ({
        id: row.id,
        code: row.code,
        name: row.name,
        salePrice: row.sale_price,
      })),
      error: null,
    }
  }

  async searchActive(term: string, limit = 10): Promise<{
    data: { id: string; code: string; name: string; salePrice: number }[]
    error: PostgrestError | null
  }> {
    let query = supabase
      .from("kits")
      .select("id, code, name, sale_price")
      .eq("is_active", true)
      .limit(limit)

    if (term.trim()) {
      const like = `%${term.trim()}%`
      query = query.or(`name.ilike.${like},code.ilike.${like}`)
    }

    const { data, error } = await query.order("name", { ascending: true })

    if (error) {
      return { data: [], error }
    }

    return {
      data: (data ?? []).map((row) => ({
        id: row.id,
        code: row.code,
        name: row.name,
        salePrice: row.sale_price,
      })),
      error: null,
    }
  }

  async searchActiveWithItems(term: string, limit = 10): Promise<{
    data: {
      id: string
      code: string
      name: string
      salePrice: number
      items: { variantId: string; quantity: number }[]
    }[]
    error: PostgrestError | null
  }> {
    let query = supabase
      .from("kits")
      .select("id, code, name, sale_price, kit_items(variant_id, quantity)")
      .eq("is_active", true)
      .limit(limit)

    if (term.trim()) {
      const like = `%${term.trim()}%`
      query = query.or(`name.ilike.${like},code.ilike.${like}`)
    }

    const { data, error } = await query.order("name", { ascending: true })

    if (error) {
      return { data: [], error }
    }

    return {
      data: (data ?? []).map((row) => ({
        id: row.id,
        code: row.code,
        name: row.name,
        salePrice: row.sale_price,
        items: (row.kit_items ?? []).map((item) => ({
          variantId: item.variant_id,
          quantity: item.quantity,
        })),
      })),
      error: null,
    }
  }

  async loadItems(kitId: string): Promise<{
    data: KitItem[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("kit_items")
      .select(
        "id, kit_id, variant_id, quantity, product_variants!inner(id, sku, color, size, model, product_id, products!inner(id, code, name))",
      )
      .eq("kit_id", kitId)

    if (error) {
      return { data: [], error }
    }

    const rows = (data ?? []) as unknown as KitItemRow[]

    const stock = await this.loadStockByVariants(
      rows.map((row) => row.variant_id),
    )

    return {
      data: rows.map((row) => {
        const agg = stock.data.get(row.variant_id) ?? {
          averageCost: 0,
          availableQuantity: 0,
        }

        return {
          id: row.id,
          kitId: row.kit_id,
          variantId: row.variant_id,
          quantity: row.quantity,
          productName: row.product_variants.products.name,
          productCode: row.product_variants.products.code,
          sku: row.product_variants.sku,
          attributes: joinAttributes(
            row.product_variants.color,
            row.product_variants.size,
            row.product_variants.model,
          ),
          averageCost: agg.averageCost,
          availableQuantity: agg.availableQuantity,
        } satisfies KitItem
      }),
      error: null,
    }
  }

  async loadAverageCosts(variantIds: string[]): Promise<{
    data: Map<string, number>
    error: PostgrestError | null
  }> {
    const stock = await this.loadStockByVariants(variantIds)

    if (stock.error) {
      return { data: new Map(), error: stock.error }
    }

    const map = new Map<string, number>()
    for (const [variantId, agg] of stock.data) {
      map.set(variantId, agg.averageCost)
    }

    return { data: map, error: null }
  }

  private async loadAvailability(kitIds: string[]): Promise<Map<string, number>> {
    const map = new Map<string, number>()

    if (kitIds.length === 0) {
      return map
    }

    const { data: itemsData, error: itemsError } = await supabase
      .from("kit_items")
      .select("kit_id, variant_id, quantity")
      .in("kit_id", kitIds)

    if (itemsError || !itemsData) {
      return map
    }

    const stock = await this.loadStockByVariants(
      (itemsData ?? []).map((row) => row.variant_id),
    )

    const byKit = new Map<string, { quantity: number; availableQuantity: number }[]>()

    for (const row of itemsData ?? []) {
      const list = byKit.get(row.kit_id) ?? []
      const agg = stock.data.get(row.variant_id)
      list.push({
        quantity: row.quantity,
        availableQuantity: agg?.availableQuantity ?? 0,
      })
      byKit.set(row.kit_id, list)
    }

    for (const [kitId, list] of byKit) {
      map.set(kitId, computeAvailableQuantity(list))
    }

    return map
  }

  private async loadStockByVariants(
    variantIds: string[],
  ): Promise<{
    data: Map<string, { averageCost: number; availableQuantity: number }>
    error: PostgrestError | null
  }> {
    const map = new Map<string, { averageCost: number; availableQuantity: number }>()

    if (variantIds.length === 0) {
      return { data: map, error: null }
    }

    const { data, error } = await supabase
      .from("stock_items")
      .select("variant_id, quantity, reserved_quantity, average_cost")
      .in("variant_id", variantIds)

    if (error) {
      return { data: map, error }
    }

    type Agg = {
      quantity: number
      available: number
      totalValue: number
    }

    const aggs = new Map<string, Agg>()

    for (const row of (data ?? []) as unknown as StockRow[]) {
      const agg = aggs.get(row.variant_id) ?? {
        quantity: 0,
        available: 0,
        totalValue: 0,
      }
      agg.quantity += row.quantity
      agg.available += row.quantity - row.reserved_quantity
      agg.totalValue += row.quantity * row.average_cost
      aggs.set(row.variant_id, agg)
    }

    for (const [variantId, agg] of aggs) {
      map.set(variantId, {
        averageCost: agg.quantity > 0 ? roundMoney(agg.totalValue / agg.quantity) : 0,
        availableQuantity: roundQuantity(Math.max(0, agg.available)),
      })
    }

    return { data: map, error: null }
  }

  async create(
    input: TablesInsert<"kits">,
    items: { variant_id: string; quantity: number }[],
  ): Promise<{ data: Kit | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("kits")
      .insert(input)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    if (items.length > 0) {
      const { error: itemsError } = await supabase.from("kit_items").insert(
        items.map((item) => ({ ...item, kit_id: data.id })),
      )

      if (itemsError) {
        return { data: null, error: itemsError }
      }
    }

    return { data: toKit(data), error: null }
  }

  async update(
    id: string,
    patch: TablesUpdate<"kits">,
    items: { variant_id: string; quantity: number }[],
  ): Promise<{ data: Kit | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("kits")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    const { error: deleteError } = await supabase
      .from("kit_items")
      .delete()
      .eq("kit_id", id)

    if (deleteError) {
      return { data: null, error: deleteError }
    }

    if (items.length > 0) {
      const { error: itemsError } = await supabase.from("kit_items").insert(
        items.map((item) => ({ ...item, kit_id: id })),
      )

      if (itemsError) {
        return { data: null, error: itemsError }
      }
    }

    return { data: toKit(data), error: null }
  }

  async setActive(
    id: string,
    isActive: boolean,
  ): Promise<{ data: Kit | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("kits")
      .update({ is_active: isActive })
      .eq("id", id)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toKit(data), error: null }
  }

  async insertPriceHistory(input: {
    kitId: string
    salePrice: number
    minPrice: number
    totalCost: number
    marginPercent: number
    markupPercent: number
    changedBy: string | null
  }): Promise<{ error: PostgrestError | null }> {
    const { error } = await supabase.from("kit_price_history").insert({
      kit_id: input.kitId,
      sale_price: input.salePrice,
      min_price: input.minPrice,
      total_cost: input.totalCost,
      margin_percent: input.marginPercent,
      markup_percent: input.markupPercent,
      changed_by: input.changedBy,
    })

    return { error }
  }
}
