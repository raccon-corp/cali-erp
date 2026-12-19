import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import type {
  Promotion,
  PromotionDetail,
  PromotionItem,
  PromotionItemDetail,
  PromotionListItem,
  PromotionTarget,
  PromotionTargetDetail,
} from "@/modules/kits/schemas/promotion"

type PromotionRow = Tables<"promotions">

type TargetRow = {
  id: string
  promotion_id: string
  target_type: "variant" | "kit" | "category"
  target_id: string
}

type ItemRow = {
  id: string
  promotion_id: string
  role: "required" | "reward"
  variant_id: string | null
  kit_id: string | null
  quantity: number
}

function toPromotion(row: PromotionRow): Promotion {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    kind: row.kind,
    discountType: row.discount_type,
    value: row.value,
    minQuantity: row.min_quantity,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    isActive: row.is_active,
    priority: row.priority,
    maxUses: row.max_uses,
    maxUsesPerCustomer: row.max_uses_per_customer,
    stackable: row.stackable,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export type ListPromotionsParams = {
  search: string
  status: "all" | "active" | "inactive"
  page: number
  pageSize: number
}

export class PromotionsRepository {
  async nextCode(): Promise<{ data: string | null; error: PostgrestError | null }> {
    const { data, error } = await supabase.rpc("next_code", {
      p_entity: "promotion",
      p_prefix: "PRO-",
    })

    return { data: typeof data === "string" ? data : null, error }
  }

  async list(params: ListPromotionsParams): Promise<{
    data: PromotionListItem[]
    total: number
    error: PostgrestError | null
  }> {
    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    let query = supabase
      .from("promotions")
      .select("*, promotion_targets(count), promotion_usage(count)", {
        count: "exact",
      })

    if (params.search.trim()) {
      const like = `%${params.search.trim()}%`
      query = query.or(`name.ilike.${like},code.ilike.${like}`)
    }
    if (params.status !== "all") {
      query = query.eq("is_active", params.status === "active")
    }

    const { data, error, count } = await query
      .order("priority", { ascending: false })
      .order("created_at", { ascending: false })
      .range(from, to)

    if (error) {
      return { data: [], total: 0, error }
    }

    const rows = (data ?? []) as unknown as (PromotionRow & {
      promotion_targets: { count: number }[]
      promotion_usage: { count: number }[]
    })[]

    return {
      data: rows.map((row) => ({
        ...toPromotion(row),
        targetsCount: row.promotion_targets?.[0]?.count ?? 0,
        usageCount: row.promotion_usage?.[0]?.count ?? 0,
      })),
      total: count ?? 0,
      error: null,
    }
  }

  async findById(id: string): Promise<{
    data: PromotionDetail | null
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("promotions")
      .select("*")
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    const [targets, items] = await Promise.all([
      this.loadTargets(id),
      this.loadItems(id),
    ])

    if (targets.error) {
      return { data: null, error: targets.error }
    }
    if (items.error) {
      return { data: null, error: items.error }
    }

    return {
      data: {
        ...toPromotion(data),
        targets: targets.data,
        items: items.data,
      },
      error: null,
    }
  }

  private async loadTargets(promotionId: string): Promise<{
    data: PromotionTargetDetail[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("promotion_targets")
      .select("*")
      .eq("promotion_id", promotionId)

    if (error) {
      return { data: [], error }
    }

    const rows = (data ?? []) as unknown as TargetRow[]
    const labels = await this.resolveTargetLabels(rows)

    return {
      data: rows.map((row) => ({
        id: row.id,
        promotionId: row.promotion_id,
        targetType: row.target_type,
        targetId: row.target_id,
        targetLabel: labels.get(row.target_id) ?? "—",
      })),
      error: null,
    }
  }

  private async loadItems(promotionId: string): Promise<{
    data: PromotionItemDetail[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("promotion_items")
      .select("*")
      .eq("promotion_id", promotionId)

    if (error) {
      return { data: [], error }
    }

    const rows = (data ?? []) as unknown as ItemRow[]
    const variantIds = rows.filter((row) => row.variant_id).map((row) => row.variant_id!)
    const kitIds = rows.filter((row) => row.kit_id).map((row) => row.kit_id!)

    const [variantLabels, kitLabels] = await Promise.all([
      this.resolveVariantLabels(variantIds),
      this.resolveKitLabels(kitIds),
    ])

    return {
      data: rows.map((row) => ({
        id: row.id,
        promotionId: row.promotion_id,
        role: row.role,
        variantId: row.variant_id,
        kitId: row.kit_id,
        quantity: row.quantity,
        label:
          (row.variant_id ? variantLabels.get(row.variant_id) : null) ??
          (row.kit_id ? kitLabels.get(row.kit_id) : null) ??
          "—",
      })),
      error: null,
    }
  }

  private async resolveTargetLabels(
    targets: TargetRow[],
  ): Promise<Map<string, string>> {
    const map = new Map<string, string>()

    const variantIds = targets
      .filter((target) => target.target_type === "variant")
      .map((target) => target.target_id)
    const kitIds = targets
      .filter((target) => target.target_type === "kit")
      .map((target) => target.target_id)
    const categoryIds = targets
      .filter((target) => target.target_type === "category")
      .map((target) => target.target_id)

    const [variantLabels, kitLabels, categoryLabels] = await Promise.all([
      this.resolveVariantLabels(variantIds),
      this.resolveKitLabels(kitIds),
      this.resolveCategoryLabels(categoryIds),
    ])

    for (const target of targets) {
      if (target.target_type === "variant") {
        map.set(target.target_id, variantLabels.get(target.target_id) ?? "—")
      } else if (target.target_type === "kit") {
        map.set(target.target_id, kitLabels.get(target.target_id) ?? "—")
      } else {
        map.set(target.target_id, categoryLabels.get(target.target_id) ?? "—")
      }
    }

    return map
  }

  private async resolveVariantLabels(
    variantIds: string[],
  ): Promise<Map<string, string>> {
    const map = new Map<string, string>()

    if (variantIds.length === 0) {
      return map
    }

    const { data, error } = await supabase
      .from("product_variants")
      .select("id, sku, products!inner(name)")
      .in("id", variantIds)

    if (error) {
      return map
    }

    for (const row of (data ?? []) as unknown as {
      id: string
      sku: string
      products: { name: string }
    }[]) {
      map.set(row.id, `${row.products.name} (${row.sku})`)
    }

    return map
  }

  private async resolveKitLabels(kitIds: string[]): Promise<Map<string, string>> {
    const map = new Map<string, string>()

    if (kitIds.length === 0) {
      return map
    }

    const { data, error } = await supabase
      .from("kits")
      .select("id, name")
      .in("id", kitIds)

    if (error) {
      return map
    }

    for (const row of data ?? []) {
      map.set(row.id, row.name)
    }

    return map
  }

  private async resolveCategoryLabels(
    categoryIds: string[],
  ): Promise<Map<string, string>> {
    const map = new Map<string, string>()

    if (categoryIds.length === 0) {
      return map
    }

    const { data, error } = await supabase
      .from("product_categories")
      .select("id, name")
      .in("id", categoryIds)

    if (error) {
      return map
    }

    for (const row of data ?? []) {
      map.set(row.id, row.name)
    }

    return map
  }

  async loadVariantCategories(variantIds: string[]): Promise<{
    data: Map<string, string>
    error: PostgrestError | null
  }> {
    const map = new Map<string, string>()

    if (variantIds.length === 0) {
      return { data: map, error: null }
    }

    const { data, error } = await supabase
      .from("product_variants")
      .select("id, products!inner(category_id)")
      .in("id", variantIds)

    if (error) {
      return { data: map, error }
    }

    for (const row of (data ?? []) as unknown as {
      id: string
      products: { category_id: string | null }
    }[]) {
      if (row.products.category_id) {
        map.set(row.id, row.products.category_id)
      }
    }

    return { data: map, error: null }
  }

  async create(
    input: TablesInsert<"promotions">,
    targets: { target_type: "variant" | "kit" | "category"; target_id: string }[],
    items: {
      role: "required" | "reward"
      variant_id: string | null
      kit_id: string | null
      quantity: number
    }[],
  ): Promise<{ data: Promotion | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("promotions")
      .insert(input)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    const { error: targetsError } = await supabase.from("promotion_targets").insert(
      targets.map((target) => ({ ...target, promotion_id: data.id })),
    )

    if (targetsError) {
      return { data: null, error: targetsError }
    }

    if (items.length > 0) {
      const { error: itemsError } = await supabase.from("promotion_items").insert(
        items.map((item) => ({ ...item, promotion_id: data.id })),
      )

      if (itemsError) {
        return { data: null, error: itemsError }
      }
    }

    return { data: toPromotion(data), error: null }
  }

  async update(
    id: string,
    patch: TablesUpdate<"promotions">,
    targets: { target_type: "variant" | "kit" | "category"; target_id: string }[],
    items: {
      role: "required" | "reward"
      variant_id: string | null
      kit_id: string | null
      quantity: number
    }[],
  ): Promise<{ data: Promotion | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("promotions")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    await supabase.from("promotion_targets").delete().eq("promotion_id", id)
    await supabase.from("promotion_items").delete().eq("promotion_id", id)

    const { error: targetsError } = await supabase.from("promotion_targets").insert(
      targets.map((target) => ({ ...target, promotion_id: id })),
    )

    if (targetsError) {
      return { data: null, error: targetsError }
    }

    if (items.length > 0) {
      const { error: itemsError } = await supabase.from("promotion_items").insert(
        items.map((item) => ({ ...item, promotion_id: id })),
      )

      if (itemsError) {
        return { data: null, error: itemsError }
      }
    }

    return { data: toPromotion(data), error: null }
  }

  async setActive(
    id: string,
    isActive: boolean,
  ): Promise<{ data: Promotion | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("promotions")
      .update({ is_active: isActive })
      .eq("id", id)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toPromotion(data), error: null }
  }

  async listActiveForEvaluation(): Promise<{
    data: {
      promotion: Promotion
      targets: PromotionTarget[]
      items: PromotionItem[]
      usageCount: number
      usageByCustomer: Map<string, number>
    }[]
    error: PostgrestError | null
  }> {
    const now = new Date().toISOString()

    const { data, error } = await supabase
      .from("promotions")
      .select(
        "*, promotion_targets(*), promotion_items(*), promotion_usage(customer_id)",
      )
      .eq("is_active", true)
      .or(`starts_at.is.null,starts_at.lte.${now}`)
      .order("priority", { ascending: false })

    if (error) {
      return { data: [], error }
    }

    const rows = (data ?? []) as unknown as (PromotionRow & {
      promotion_targets: TargetRow[]
      promotion_items: ItemRow[]
      promotion_usage: { customer_id: string | null }[]
    })[]

    const result = rows
      .filter((row) => {
        if (!row.ends_at) {
          return true
        }
        return new Date(row.ends_at).getTime() > Date.now()
      })
      .map((row) => {
        const usageByCustomer = new Map<string, number>()
        for (const usage of row.promotion_usage ?? []) {
          if (usage.customer_id) {
            usageByCustomer.set(
              usage.customer_id,
              (usageByCustomer.get(usage.customer_id) ?? 0) + 1,
            )
          }
        }

        return {
          promotion: toPromotion(row),
          targets: (row.promotion_targets ?? []).map((target) => ({
            id: target.id,
            promotionId: target.promotion_id,
            targetType: target.target_type,
            targetId: target.target_id,
          })),
          items: (row.promotion_items ?? []).map((item) => ({
            id: item.id,
            promotionId: item.promotion_id,
            role: item.role,
            variantId: item.variant_id,
            kitId: item.kit_id,
            quantity: item.quantity,
          })),
          usageCount: row.promotion_usage?.length ?? 0,
          usageByCustomer,
        }
      })

    return { data: result, error: null }
  }
}
