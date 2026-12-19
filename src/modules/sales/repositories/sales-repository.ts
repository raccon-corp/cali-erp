import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { Json } from "@/infra/supabase/database.types"
import type { Result } from "@/lib/result"
import { Ok, Err } from "@/lib/result"
import { rpcErrorMessage } from "@/modules/sales/lib/rpc-error"
import type {
  SaleComponent,
  SaleDetail,
  SaleItem,
  SaleListItem,
  SalePayment,
} from "@/modules/sales/schemas/sale"

type SaleListRow = {
  id: string
  code: string
  status: "draft" | "confirmed" | "cancelled" | "returned" | "partially_returned"
  sale_date: string
  total: number
  cost_total: number
  gross_profit: number
  customers: { name: string } | null
  sale_items: { count: number }[]
  sale_payments: { payment_methods: { name: string } | null }[]
}

type SaleDetailRow = {
  id: string
  code: string
  status: "draft" | "confirmed" | "cancelled" | "returned" | "partially_returned"
  cash_session_id: string | null
  location_id: string | null
  customer_id: string | null
  sale_date: string
  subtotal: number
  discount_amount: number
  total: number
  cost_total: number
  gross_profit: number
  notes: string | null
  cancel_reason: string | null
  stock_locations: { name: string } | null
  customers: { name: string } | null
  sale_items: {
    id: string
    item_type: "variant" | "kit"
    variant_id: string | null
    kit_id: string | null
    quantity: number
    unit_price: number
    discount_amount: number
    total: number
    cost_total: number
    promotion_id: string | null
    original_unit_price: number | null
    sort_order: number
    product_variants: {
      sku: string
      products: { name: string }
    } | null
    kits: { name: string } | null
    sale_item_components: {
      id: string
      variant_id: string
      quantity: number
      unit_cost: number
      total_cost: number
      product_variants: { sku: string; products: { name: string } }
    }[]
  }[]
  sale_payments: {
    id: string
    payment_method_id: string | null
    amount: number
    installments: number
    fee_percent: number
    fee_amount: number
    net_amount: number
    description: string | null
    payment_methods: { name: string } | null
  }[]
}

export type ListSalesParams = {
  search: string
  status: "all" | "confirmed" | "cancelled" | "returned" | "partially_returned"
  startDate: string | null
  endDate: string | null
  customerId: string | null
  paymentMethodId: string | null
  page: number
  pageSize: number
}

function summarizePayments(
  payments: { payment_methods: { name: string } | null }[],
): string {
  const names = payments
    .map((payment) => payment.payment_methods?.name)
    .filter((name): name is string => Boolean(name))

  const unique = Array.from(new Set(names))

  if (unique.length === 0) {
    return "—"
  }

  return unique.join(", ")
}

export class SalesRepository {
  async nextCode(): Promise<{ data: string | null; error: PostgrestError | null }> {
    const { data, error } = await supabase.rpc("next_code", {
      p_entity: "sale",
      p_prefix: "VND-",
    })

    return { data: typeof data === "string" ? data : null, error }
  }

  async summary(params: {
    startDate: string | null
    endDate: string | null
  }): Promise<{
    data: { revenue: number; count: number; profit: number }
    error: PostgrestError | null
  }> {
    let query = supabase
      .from("sales")
      .select("total, gross_profit")
      .in("status", ["confirmed", "returned", "partially_returned"])

    if (params.startDate) {
      query = query.gte("sale_date", `${params.startDate}T00:00:00`)
    }
    if (params.endDate) {
      query = query.lte("sale_date", `${params.endDate}T23:59:59`)
    }

    const { data, error } = await query

    if (error) {
      return { data: { revenue: 0, count: 0, profit: 0 }, error }
    }

    const rows = data ?? []

    return {
      data: {
        revenue: rows.reduce((acc, row) => acc + row.total, 0),
        count: rows.length,
        profit: rows.reduce((acc, row) => acc + row.gross_profit, 0),
      },
      error: null,
    }
  }

  async nextReturnCode(): Promise<{
    data: string | null
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase.rpc("next_code", {
      p_entity: "sale_return",
      p_prefix: "DEV-",
    })

    return { data: typeof data === "string" ? data : null, error }
  }

  async nextReceivableCode(): Promise<{
    data: string | null
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase.rpc("next_code", {
      p_entity: "receivable",
      p_prefix: "CR-",
    })

    return { data: typeof data === "string" ? data : null, error }
  }

  async list(params: ListSalesParams): Promise<{
    data: SaleListItem[]
    total: number
    error: PostgrestError | null
  }> {
    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    if (params.paymentMethodId) {
      return this.listByPaymentMethod(params)
    }

    let query = supabase
      .from("sales")
      .select(
        "id, code, status, sale_date, total, cost_total, gross_profit, customers(name), sale_items(count), sale_payments(payment_methods(name))",
        { count: "exact" },
      )

    if (params.search.trim()) {
      query = query.ilike("code", `%${params.search.trim()}%`)
    }
    if (params.status !== "all") {
      query = query.eq("status", params.status)
    }
    if (params.startDate) {
      query = query.gte("sale_date", `${params.startDate}T00:00:00`)
    }
    if (params.endDate) {
      query = query.lte("sale_date", `${params.endDate}T23:59:59`)
    }
    if (params.customerId) {
      query = query.eq("customer_id", params.customerId)
    }

    const { data, error, count } = await query
      .order("sale_date", { ascending: false })
      .range(from, to)

    if (error) {
      return { data: [], total: 0, error }
    }

    const rows = (data ?? []) as unknown as SaleListRow[]

    return {
      data: rows.map((row) => ({
        id: row.id,
        code: row.code,
        status: row.status,
        saleDate: row.sale_date,
        total: row.total,
        costTotal: row.cost_total,
        grossProfit: row.gross_profit,
        customerName: row.customers?.name ?? null,
        paymentSummary: summarizePayments(row.sale_payments ?? []),
        itemsCount: row.sale_items?.[0]?.count ?? 0,
      })),
      total: count ?? 0,
      error: null,
    }
  }

  private async listByPaymentMethod(
    params: ListSalesParams,
  ): Promise<{
    data: SaleListItem[]
    total: number
    error: PostgrestError | null
  }> {
    const { data: paymentRows, error: paymentError } = await supabase
      .from("sale_payments")
      .select("sale_id")
      .eq("payment_method_id", params.paymentMethodId!)

    if (paymentError) {
      return { data: [], total: 0, error: paymentError }
    }

    const saleIds = (paymentRows ?? []).map((row) => row.sale_id)

    if (saleIds.length === 0) {
      return { data: [], total: 0, error: null }
    }

    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    let query = supabase
      .from("sales")
      .select(
        "id, code, status, sale_date, total, cost_total, gross_profit, customers(name), sale_items(count), sale_payments(payment_methods(name))",
        { count: "exact" },
      )
      .in("id", saleIds)

    if (params.status !== "all") {
      query = query.eq("status", params.status)
    }

    const { data, error, count } = await query
      .order("sale_date", { ascending: false })
      .range(from, to)

    if (error) {
      return { data: [], total: 0, error }
    }

    const rows = (data ?? []) as unknown as SaleListRow[]

    return {
      data: rows.map((row) => ({
        id: row.id,
        code: row.code,
        status: row.status,
        saleDate: row.sale_date,
        total: row.total,
        costTotal: row.cost_total,
        grossProfit: row.gross_profit,
        customerName: row.customers?.name ?? null,
        paymentSummary: summarizePayments(row.sale_payments ?? []),
        itemsCount: row.sale_items?.[0]?.count ?? 0,
      })),
      total: count ?? 0,
      error: null,
    }
  }

  async findById(id: string): Promise<{
    data: SaleDetail | null
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("sales")
      .select(
        "id, code, status, cash_session_id, location_id, customer_id, sale_date, subtotal, discount_amount, total, cost_total, gross_profit, notes, cancel_reason, stock_locations(name), customers(name), sale_items(*, product_variants(sku, products(name)), kits(name), sale_item_components(*, product_variants(sku, products(name)))), sale_payments(*, payment_methods(name))",
      )
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    const row = data as unknown as SaleDetailRow

    const items: SaleItem[] = (row.sale_items ?? [])
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((item) => {
        const description =
          item.item_type === "kit"
            ? item.kits?.name ?? "Kit"
            : `${item.product_variants?.products.name ?? "Produto"} (${item.product_variants?.sku ?? "—"})`

        const components: SaleComponent[] = (item.sale_item_components ?? []).map(
          (component) => ({
            id: component.id,
            variantId: component.variant_id,
            quantity: component.quantity,
            unitCost: component.unit_cost,
            totalCost: component.total_cost,
            productName: component.product_variants.products.name,
            sku: component.product_variants.sku,
          }),
        )

        return {
          id: item.id,
          itemType: item.item_type,
          variantId: item.variant_id,
          kitId: item.kit_id,
          quantity: item.quantity,
          unitPrice: item.unit_price,
          discountAmount: item.discount_amount,
          total: item.total,
          costTotal: item.cost_total,
          promotionId: item.promotion_id,
          originalUnitPrice: item.original_unit_price,
          sortOrder: item.sort_order,
          description,
          components,
        }
      })

    const payments: SalePayment[] = (row.sale_payments ?? []).map((payment) => ({
      id: payment.id,
      paymentMethodId: payment.payment_method_id,
      amount: payment.amount,
      installments: payment.installments,
      feePercent: payment.fee_percent,
      feeAmount: payment.fee_amount,
      netAmount: payment.net_amount,
      description: payment.description,
      methodName: payment.payment_methods?.name ?? "—",
    }))

    return {
      data: {
        id: row.id,
        code: row.code,
        status: row.status,
        cashSessionId: row.cash_session_id,
        locationId: row.location_id,
        locationName: row.stock_locations?.name ?? null,
        customerId: row.customer_id,
        customerName: row.customers?.name ?? null,
        saleDate: row.sale_date,
        subtotal: row.subtotal,
        discountAmount: row.discount_amount,
        total: row.total,
        costTotal: row.cost_total,
        grossProfit: row.gross_profit,
        notes: row.notes,
        cancelReason: row.cancel_reason,
        items,
        payments,
      },
      error: null,
    }
  }

  async confirm(payload: Json): Promise<Result<{ saleId: string; code: string }>> {
    const { data, error } = await supabase.rpc("confirm_sale", {
      p_payload: payload,
    })

    if (error) {
      return Err(rpcErrorMessage(error))
    }

    const result = (data ?? {}) as { sale_id?: string; code?: string }

    return Ok({ saleId: result.sale_id ?? "", code: result.code ?? "" })
  }

  async cancel(payload: Json): Promise<Result<{ saleId: string }>> {
    const { data, error } = await supabase.rpc("cancel_sale", {
      p_payload: payload,
    })

    if (error) {
      return Err(rpcErrorMessage(error))
    }

    const result = (data ?? {}) as { sale_id?: string }

    return Ok({ saleId: result.sale_id ?? "" })
  }

  async registerReturn(
    payload: Json,
  ): Promise<Result<{ returnId: string }>> {
    const { data, error } = await supabase.rpc("register_sale_return", {
      p_payload: payload,
    })

    if (error) {
      return Err(rpcErrorMessage(error))
    }

    const result = (data ?? {}) as { return_id?: string }

    return Ok({ returnId: result.return_id ?? "" })
  }
}
