import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { TablesUpdate } from "@/infra/supabase/database.types"
import { findVariantIdsBySearch } from "@/modules/inventory/repositories/stock-variant-lookup"
import {
  calculateMinPrice,
  calculatePracticedContribution,
} from "@/modules/pricing/lib/pricing-calculator"
import type {
  VariantPricing,
  VariantPricingStatus,
} from "@/modules/pricing/schemas/variant-pricing"

type ProductEmbed = {
  id: string
  name: string
  code: string
  category_id: string | null
  product_categories: { name: string } | null
}

type VariantPricingRow = {
  id: string
  sku: string
  color: string | null
  size: string | null
  model: string | null
  is_active: boolean
  purchase_cost: number
  additional_cost: number
  tax_id: string | null
  tax_rate: number
  pricing_mode: "margin" | "markup"
  desired_margin_percent: number
  markup_percent: number
  suggested_price: number
  sale_price: number
  min_price: number
  updated_at: string
  products: ProductEmbed | null
  taxes: { id: string; name: string } | null
}

const VARIANT_PRICING_SELECT =
  "id, sku, color, size, model, is_active, purchase_cost, additional_cost, tax_id, tax_rate, pricing_mode, desired_margin_percent, markup_percent, suggested_price, sale_price, min_price, updated_at, products!inner(id, name, code, category_id, product_categories(name)), taxes(id, name)"

function joinAttributes(
  color: string | null,
  size: string | null,
  model: string | null,
): string {
  return [color, size, model].filter(Boolean).join(" · ") || "—"
}

function computeStatus(
  row: VariantPricingRow,
  minMarginPercent: number,
): VariantPricingStatus {
  if (!row.is_active) {
    return "inativo"
  }

  if (row.sale_price <= 0) {
    return "sem_preco"
  }

  const floor = calculateMinPrice(
    row.purchase_cost,
    row.additional_cost,
    row.tax_rate,
    minMarginPercent,
  ).value

  if (floor > 0 && row.sale_price < floor) {
    return "abaixo_minimo"
  }

  return "ok"
}

function toVariantPricing(
  row: VariantPricingRow,
  minMarginPercent: number,
): VariantPricing {
  const { contributionAmount, contributionPercent } =
    calculatePracticedContribution(
      row.sale_price,
      row.purchase_cost,
      row.additional_cost,
      row.tax_rate,
    )

  return {
    variantId: row.id,
    productId: row.products?.id ?? "",
    productName: row.products?.name ?? "",
    productCode: row.products?.code ?? "",
    categoryId: row.products?.category_id ?? null,
    categoryName: row.products?.product_categories?.name ?? null,
    sku: row.sku,
    attributes: joinAttributes(row.color, row.size, row.model),
    isActive: row.is_active,
    purchaseCost: row.purchase_cost,
    additionalCost: row.additional_cost,
    taxId: row.tax_id,
    taxName: row.taxes?.name ?? null,
    taxRate: row.tax_rate,
    pricingMode: row.pricing_mode,
    desiredMarginPercent: row.desired_margin_percent,
    markupPercent: row.markup_percent,
    suggestedPrice: row.suggested_price,
    salePrice: row.sale_price,
    minPrice: row.min_price,
    contributionAmount,
    contributionPercent,
    status: computeStatus(row, minMarginPercent),
    updatedAt: row.updated_at,
  }
}

export type ListVariantPricingParams = {
  search: string
  categoryId: string | null
  status: "all" | "sem_preco" | "abaixo_minimo" | "inativo"
  minMarginPercent: number
  page: number
  pageSize: number
}

export type ListForAdjustmentParams = {
  scope: "selected" | "category" | "all"
  categoryId: string | null
  variantIds: string[]
  minMarginPercent: number
}

export class VariantPricingRepository {
  async list(
    params: ListVariantPricingParams,
  ): Promise<{
    data: VariantPricing[]
    total: number
    error: PostgrestError | null
  }> {
    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    let query = supabase
      .from("product_variants")
      .select(VARIANT_PRICING_SELECT, { count: "exact" })

    if (params.categoryId) {
      query = query.eq("products.category_id", params.categoryId)
    }

    if (params.status === "sem_preco") {
      query = query.eq("is_active", true).eq("sale_price", 0)
    } else if (params.status === "inativo") {
      query = query.eq("is_active", false)
    }

    const searchTerm = params.search.trim()
    if (searchTerm) {
      const { ids, error } = await findVariantIdsBySearch(searchTerm)

      if (error) {
        return { data: [], total: 0, error }
      }

      if (ids.length === 0) {
        return { data: [], total: 0, error: null }
      }

      query = query.in("id", ids)
    }

    const { data, error, count } = await query
      .order("updated_at", { ascending: false })
      .range(from, to)

    const rows = (data ?? []) as unknown as VariantPricingRow[]

    return {
      data: rows.map((row) => toVariantPricing(row, params.minMarginPercent)),
      total: count ?? 0,
      error,
    }
  }

  async findById(
    id: string,
    minMarginPercent: number,
  ): Promise<{ data: VariantPricing | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("product_variants")
      .select(VARIANT_PRICING_SELECT)
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return {
      data: toVariantPricing(data as unknown as VariantPricingRow, minMarginPercent),
      error: null,
    }
  }

  async listForAdjustment(
    params: ListForAdjustmentParams,
  ): Promise<{ data: VariantPricing[]; error: PostgrestError | null }> {
    let query = supabase
      .from("product_variants")
      .select(VARIANT_PRICING_SELECT)
      .eq("is_active", true)

    if (params.scope === "selected") {
      if (params.variantIds.length === 0) {
        return { data: [], error: null }
      }
      query = query.in("id", params.variantIds)
    } else if (params.scope === "category" && params.categoryId) {
      query = query.eq("products.category_id", params.categoryId)
    }

    const { data, error } = await query.order("updated_at", {
      ascending: false,
    })

    const rows = (data ?? []) as unknown as VariantPricingRow[]

    return {
      data: rows.map((row) => toVariantPricing(row, params.minMarginPercent)),
      error,
    }
  }

  async updatePricing(
    id: string,
    patch: TablesUpdate<"product_variants">,
  ): Promise<{ error: PostgrestError | null }> {
    const { error } = await supabase
      .from("product_variants")
      .update(patch)
      .eq("id", id)

    return { error }
  }
}
