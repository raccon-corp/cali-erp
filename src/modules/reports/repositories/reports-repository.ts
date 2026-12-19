import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  RawMovement,
  RawSale,
  RawSaleItem,
  RawSalePayment,
  RawSaleReturn,
  RawTransaction,
  RawVariant,
} from "@/modules/reports/lib/reports-aggregate"

export type LocationOption = { id: string; name: string }

export type ReportPeriodParams = {
  startDate: string | null
  endDate: string | null
  locationId: string | null
}

const SALE_STATUSES = ["confirmed", "returned", "partially_returned"] as const

export class ReportsRepository {
  async listLocations(): Promise<{
    data: LocationOption[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("stock_locations")
      .select("id, name")
      .order("name", { ascending: true })

    return { data: (data ?? []) as LocationOption[], error }
  }

  async listSales(
    params: ReportPeriodParams,
  ): Promise<{ data: RawSale[]; error: PostgrestError | null }> {
    let query = supabase
      .from("sales")
      .select(
        "id, status, sale_date, subtotal, discount_amount, total, cost_total, gross_profit, customer_id, seller_id, location_id, customers(name, trade_name)",
      )
      .in("status", SALE_STATUSES)

    if (params.startDate) {
      query = query.gte("sale_date", `${params.startDate}T00:00:00`)
    }
    if (params.endDate) {
      query = query.lte("sale_date", `${params.endDate}T23:59:59`)
    }
    if (params.locationId) {
      query = query.eq("location_id", params.locationId)
    }

    const { data, error } = await query

    return { data: (data ?? []) as unknown as RawSale[], error }
  }

  async listSaleItems(
    params: ReportPeriodParams,
  ): Promise<{ data: RawSaleItem[]; error: PostgrestError | null }> {
    let query = supabase
      .from("sale_items")
      .select(
        "sale_id, item_type, variant_id, kit_id, quantity, unit_price, discount_amount, total, cost_total, sales!inner(status, sale_date, customer_id, seller_id, location_id, customers(name, trade_name)), product_variants(sku, product_id, products(name, category_id, product_categories(name))), kits(name)",
      )
      .in("sales.status", SALE_STATUSES)

    if (params.startDate) {
      query = query.gte("sales.sale_date", `${params.startDate}T00:00:00`)
    }
    if (params.endDate) {
      query = query.lte("sales.sale_date", `${params.endDate}T23:59:59`)
    }
    if (params.locationId) {
      query = query.eq("sales.location_id", params.locationId)
    }

    const { data, error } = await query

    return { data: (data ?? []) as unknown as RawSaleItem[], error }
  }

  async listSalePayments(
    params: ReportPeriodParams,
  ): Promise<{ data: RawSalePayment[]; error: PostgrestError | null }> {
    let query = supabase
      .from("sale_payments")
      .select(
        "sale_id, payment_method_id, amount, fee_amount, installments, sales!inner(status, sale_date, location_id), payment_methods(name)",
      )
      .in("sales.status", SALE_STATUSES)

    if (params.startDate) {
      query = query.gte("sales.sale_date", `${params.startDate}T00:00:00`)
    }
    if (params.endDate) {
      query = query.lte("sales.sale_date", `${params.endDate}T23:59:59`)
    }
    if (params.locationId) {
      query = query.eq("sales.location_id", params.locationId)
    }

    const { data, error } = await query

    return { data: (data ?? []) as unknown as RawSalePayment[], error }
  }

  async listSaleReturns(
    params: ReportPeriodParams,
  ): Promise<{ data: RawSaleReturn[]; error: PostgrestError | null }> {
    let query = supabase
      .from("sale_returns")
      .select("refund_amount, returned_at, sales!inner(status, sale_date, location_id)")
      .eq("status", "confirmed")

    if (params.startDate) {
      query = query.gte("returned_at", `${params.startDate}T00:00:00`)
    }
    if (params.endDate) {
      query = query.lte("returned_at", `${params.endDate}T23:59:59`)
    }
    if (params.locationId) {
      query = query.eq("sales.location_id", params.locationId)
    }

    const { data, error } = await query

    return { data: (data ?? []) as unknown as RawSaleReturn[], error }
  }

  async listExpenseTransactions(): Promise<{
    data: RawTransaction[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("financial_transactions")
      .select(
        "direction, amount, settled_at, competence_date, financial_categories(group, name)",
      )
      .eq("direction", "out")

    return { data: (data ?? []) as unknown as RawTransaction[], error }
  }

  async listVariants(): Promise<{
    data: RawVariant[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("product_variants")
      .select(
        "id, sku, min_stock, is_active, product_id, products(name, category_id, product_categories(name)), stock_items(quantity)",
      )

    return { data: (data ?? []) as unknown as RawVariant[], error }
  }

  async listMovements(locationId: string | null): Promise<{
    data: RawMovement[]
    error: PostgrestError | null
  }> {
    let query = supabase
      .from("stock_movements")
      .select("variant_id, movement_date, location_id")

    if (locationId) {
      query = query.eq("location_id", locationId)
    }

    const { data, error } = await query

    return { data: (data ?? []) as unknown as RawMovement[], error }
  }
}
