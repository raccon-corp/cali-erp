import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  AccountRow,
  PayableInstallmentRow,
  ReceivableInstallmentRow,
  SaleRow,
  TransactionAmountRow,
  VariantStockRow,
} from "@/modules/dashboard/lib/dashboard-data"

export type LocationOption = { id: string; name: string }

export type DashboardSalesParams = {
  startDate: string | null
  endDate: string | null
  locationId: string | null
}

export class DashboardRepository {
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
    params: DashboardSalesParams,
  ): Promise<{ data: SaleRow[]; error: PostgrestError | null }> {
    let query = supabase
      .from("sales")
      .select("id, status, sale_date, total, gross_profit")
      .in("status", ["confirmed", "returned", "partially_returned"])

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

    return { data: (data ?? []) as unknown as SaleRow[], error }
  }

  async listAccounts(): Promise<{
    data: AccountRow[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("financial_accounts")
      .select("opening_balance")

    return { data: (data ?? []) as AccountRow[], error }
  }

  async listTransactionAmounts(): Promise<{
    data: TransactionAmountRow[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("financial_transactions")
      .select("direction, amount")

    return { data: (data ?? []) as unknown as TransactionAmountRow[], error }
  }

  async listReceivableInstallments(): Promise<{
    data: ReceivableInstallmentRow[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("receivable_installments")
      .select(
        "due_date, amount, paid_amount, kind, settled_at, expected_settlement_date, status, receivable_id, receivables(code, customers(name, trade_name))",
      )
      .in("status", ["open", "partial"])

    return {
      data: (data ?? []) as unknown as ReceivableInstallmentRow[],
      error,
    }
  }

  async listPayableInstallments(): Promise<{
    data: PayableInstallmentRow[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("payable_installments")
      .select("due_date, amount, paid_amount, status, payable_id, payables(code, description)")
      .in("status", ["open", "partial"])

    return {
      data: (data ?? []) as unknown as PayableInstallmentRow[],
      error,
    }
  }

  async listVariants(): Promise<{
    data: VariantStockRow[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("product_variants")
      .select("id, sku, min_stock, is_active, products(name), stock_items(quantity)")

    return { data: (data ?? []) as unknown as VariantStockRow[], error }
  }

  async listStockTotalValue(locationId: string | null): Promise<{
    data: number
    error: PostgrestError | null
  }> {
    let query = supabase.from("stock_items").select("total_value")

    if (locationId) {
      query = query.eq("location_id", locationId)
    }

    const { data, error } = await query
    const total = (data ?? []).reduce(
      (acc, row) => acc + (row.total_value || 0),
      0,
    )

    return { data: total, error }
  }

  async listMovementVariantIds(params: DashboardSalesParams): Promise<{
    data: string[] | null
    error: PostgrestError | null
  }> {
    if (!params.startDate && !params.endDate) {
      return { data: null, error: null }
    }

    let query = supabase.from("stock_movements").select("variant_id")

    if (params.startDate) {
      query = query.gte("movement_date", `${params.startDate}T00:00:00`)
    }
    if (params.endDate) {
      query = query.lte("movement_date", `${params.endDate}T23:59:59`)
    }
    if (params.locationId) {
      query = query.eq("location_id", params.locationId)
    }

    const { data, error } = await query
    const ids = Array.from(new Set((data ?? []).map((row) => row.variant_id)))

    return { data: ids, error }
  }
}
