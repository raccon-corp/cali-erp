import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import { roundPercent } from "@/lib/money"

export type PaymentMethodOption = {
  id: string
  name: string
  kind: "cash" | "pix" | "debit" | "credit" | "transfer" | "other"
  feePercent: number
  maxInstallments: number
  isActive: boolean
  sortOrder: number
  tiers: { minInstallments: number; maxInstallments: number | null; feePercent: number }[]
}

export type AccountOption = {
  id: string
  name: string
  kind: string
}

type MethodRow = {
  id: string
  name: string
  kind: "cash" | "pix" | "debit" | "credit" | "transfer" | "other"
  fee_percent: number
  max_installments: number
  is_active: boolean
  sort_order: number
  payment_method_fee_tiers: {
    min_installments: number
    max_installments: number | null
    fee_percent: number
  }[]
}

export class SalesSupportRepository {
  async listPaymentMethods(): Promise<{
    data: PaymentMethodOption[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("payment_methods")
      .select("*, payment_method_fee_tiers(min_installments, max_installments, fee_percent)")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true })

    if (error) {
      return { data: [], error }
    }

    const rows = (data ?? []) as unknown as MethodRow[]

    return {
      data: rows.map((row) => ({
        id: row.id,
        name: row.name,
        kind: row.kind,
        feePercent: roundPercent(row.fee_percent),
        maxInstallments: row.max_installments,
        isActive: row.is_active,
        sortOrder: row.sort_order,
        tiers: (row.payment_method_fee_tiers ?? [])
          .map((tier) => ({
            minInstallments: tier.min_installments,
            maxInstallments: tier.max_installments,
            feePercent: roundPercent(tier.fee_percent),
          }))
          .sort((a, b) => a.minInstallments - b.minInstallments),
      })),
      error: null,
    }
  }

  async listAccounts(): Promise<{
    data: AccountOption[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("financial_accounts")
      .select("id, name, kind")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true })

    if (error) {
      return { data: [], error }
    }

    return {
      data: (data ?? []).map((row) => ({
        id: row.id,
        name: row.name,
        kind: row.kind,
      })),
      error: null,
    }
  }

  async searchVariants(term: string, locationId: string | null, limit = 20): Promise<{
    data: PdvVariantResult[]
    error: PostgrestError | null
  }> {
    const trimmed = term.trim()

    let variantIds: string[] | null = null

    if (trimmed) {
      const [variantResult, productResult] = await Promise.all([
        supabase
          .from("product_variants")
          .select("id")
          .or(`sku.ilike.%${trimmed}%,barcode.ilike.%${trimmed}%`),
        supabase
          .from("products")
          .select("id")
          .or(`name.ilike.%${trimmed}%,code.ilike.%${trimmed}%`),
      ])

      if (variantResult.error) {
        return { data: [], error: variantResult.error }
      }
      if (productResult.error) {
        return { data: [], error: productResult.error }
      }

      const productIds = (productResult.data ?? []).map((product) => product.id)

      let productVariantIds: string[] = []

      if (productIds.length > 0) {
        const { data, error } = await supabase
          .from("product_variants")
          .select("id")
          .in("product_id", productIds)

        if (error) {
          return { data: [], error }
        }

        productVariantIds = (data ?? []).map((variant) => variant.id)
      }

      variantIds = Array.from(
        new Set([
          ...(variantResult.data ?? []).map((variant) => variant.id),
          ...productVariantIds,
        ]),
      )

      if (variantIds.length === 0) {
        return { data: [], error: null }
      }
    }

    let query = supabase
      .from("product_variants")
      .select(
        "id, sku, barcode, color, size, model, sale_price, is_active, product_id, products!inner(id, code, name)",
      )
      .eq("is_active", true)

    if (variantIds) {
      query = query.in("id", variantIds)
    }

    const { data, error } = await query
      .order("name", { referencedTable: "products", ascending: true })
      .limit(limit)

    if (error) {
      return { data: [], error }
    }

    const rows = (data ?? []) as unknown as VariantRow[]

    const stock = await this.loadStock(rows.map((row) => row.id), locationId)

    return {
      data: rows.map((row) => {
        const agg = stock.get(row.id) ?? { available: 0 }

        return {
          variantId: row.id,
          productId: row.product_id,
          productName: row.products.name,
          productCode: row.products.code,
          sku: row.sku,
          barcode: row.barcode,
          attributes: [row.color, row.size, row.model].filter(Boolean).join(" · ") || "—",
          salePrice: row.sale_price,
          availableQuantity: agg.available,
        }
      }),
      error: null,
    }
  }

  private async loadStock(
    variantIds: string[],
    locationId: string | null,
  ): Promise<Map<string, { available: number }>> {
    const map = new Map<string, { available: number }>()

    if (variantIds.length === 0) {
      return map
    }

    let query = supabase
      .from("stock_items")
      .select("variant_id, quantity, reserved_quantity")
      .in("variant_id", variantIds)

    if (locationId) {
      query = query.eq("location_id", locationId)
    }

    const { data } = await query

    for (const row of data ?? []) {
      const current = map.get(row.variant_id) ?? { available: 0 }
      current.available += row.quantity - row.reserved_quantity
      map.set(row.variant_id, current)
    }

    return map
  }
}

export type PdvVariantResult = {
  variantId: string
  productId: string
  productName: string
  productCode: string
  sku: string
  barcode: string | null
  attributes: string
  salePrice: number
  availableQuantity: number
}

type VariantRow = {
  id: string
  sku: string
  barcode: string | null
  color: string | null
  size: string | null
  model: string | null
  sale_price: number
  is_active: boolean
  product_id: string
  products: { id: string; code: string; name: string }
}
