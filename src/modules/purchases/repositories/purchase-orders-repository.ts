import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import type {
  PurchaseOrderDetail,
  PurchaseOrderItem,
  PurchaseOrderListItem,
  PurchaseReceiptSummary,
} from "@/modules/purchases/schemas/purchase-order"

type OrderRow = Tables<"purchase_orders">
type OrderItemRow = Tables<"purchase_order_items">
type ReceiptRow = Tables<"purchase_receipts">

function joinAttributes(
  color: string | null,
  size: string | null,
  model: string | null,
): string {
  return [color, size, model].filter(Boolean).join(" · ") || "—"
}

type ListOrderRow = OrderRow & {
  suppliers: { id: string; legal_name: string; trade_name: string | null } | null
  purchase_order_items: Array<{
    quantity: number
    received_quantity: number
  }>
}

type DetailItemRow = OrderItemRow & {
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

type DetailReceiptRow = ReceiptRow & {
  purchase_receipt_items: { count: number }[]
}

type DetailOrderRow = OrderRow & {
  suppliers: { id: string; legal_name: string; trade_name: string | null } | null
  purchase_order_items: DetailItemRow[]
  purchase_receipts: DetailReceiptRow[]
}

const LIST_SELECT =
  "*, suppliers!inner(id, legal_name, trade_name), purchase_order_items(quantity, received_quantity)"

const DETAIL_SELECT =
  "*, suppliers!inner(id, legal_name, trade_name), purchase_order_items(*, product_variants!inner(id, sku, color, size, model, product_id, products!inner(id, code, name))), purchase_receipts(id, code, received_at, invoice_number, total, purchase_receipt_items(count))"

export type ListPurchaseOrdersParams = {
  status: "all" | "draft" | "ordered" | "partially_received" | "received" | "cancelled"
  supplierId: string | null
  fromDate: string | null
  toDate: string | null
  page: number
  pageSize: number
}

export class PurchaseOrdersRepository {
  async nextCode(): Promise<{ data: string | null; error: PostgrestError | null }> {
    const { data, error } = await supabase.rpc("next_code", {
      p_entity: "purchase_order",
      p_prefix: "OC-",
    })

    return { data: typeof data === "string" ? data : null, error }
  }

  async list(
    params: ListPurchaseOrdersParams,
  ): Promise<{
    data: PurchaseOrderListItem[]
    total: number
    error: PostgrestError | null
  }> {
    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    let query = supabase
      .from("purchase_orders")
      .select(LIST_SELECT, { count: "exact" })

    if (params.status !== "all") {
      query = query.eq("status", params.status)
    }
    if (params.supplierId) {
      query = query.eq("supplier_id", params.supplierId)
    }
    if (params.fromDate) {
      query = query.gte("order_date", params.fromDate)
    }
    if (params.toDate) {
      query = query.lte("order_date", params.toDate)
    }

    const { data, error, count } = await query
      .order("order_date", { ascending: false })
      .order("created_at", { ascending: false })
      .range(from, to)

    const rows = (data ?? []) as unknown as ListOrderRow[]

    return {
      data: rows.map((row) => {
        const items = row.purchase_order_items ?? []
        const orderedQuantity = items.reduce(
          (sum, item) => sum + item.quantity,
          0,
        )
        const receivedQuantity = items.reduce(
          (sum, item) => sum + item.received_quantity,
          0,
        )

        return {
          id: row.id,
          code: row.code,
          status: row.status,
          supplierId: row.supplier_id,
          supplierName:
            row.suppliers?.trade_name ?? row.suppliers?.legal_name ?? "—",
          orderDate: row.order_date,
          expectedDate: row.expected_date,
          total: row.total,
          itemsCount: items.length,
          orderedQuantity,
          receivedQuantity,
        } satisfies PurchaseOrderListItem
      }),
      total: count ?? 0,
      error,
    }
  }

  async findById(
    id: string,
  ): Promise<{
    data: PurchaseOrderDetail | null
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("purchase_orders")
      .select(DETAIL_SELECT)
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    const row = data as unknown as DetailOrderRow

    const items: PurchaseOrderItem[] = (row.purchase_order_items ?? []).map(
      (item) => {
        const variant = item.product_variants
        return {
          id: item.id,
          variantId: item.variant_id,
          productId: variant.product_id,
          productName: variant.products.name,
          productCode: variant.products.code,
          sku: variant.sku,
          attributes: joinAttributes(
            variant.color,
            variant.size,
            variant.model,
          ),
          quantity: item.quantity,
          unitCost: item.unit_cost,
          discountAmount: item.discount_amount,
          total: item.total,
          receivedQuantity: item.received_quantity,
        }
      },
    )

    const receipts: PurchaseReceiptSummary[] = (row.purchase_receipts ?? []).map(
      (receipt) => ({
        id: receipt.id,
        code: receipt.code,
        receivedAt: receipt.received_at,
        invoiceNumber: receipt.invoice_number,
        total: receipt.total,
        itemsCount: receipt.purchase_receipt_items?.[0]?.count ?? 0,
      }),
    )

    return {
      data: {
        id: row.id,
        code: row.code,
        status: row.status,
        supplierId: row.supplier_id,
        supplierName:
          row.suppliers?.trade_name ?? row.suppliers?.legal_name ?? "—",
        orderDate: row.order_date,
        expectedDate: row.expected_date,
        paymentTerms: row.payment_terms,
        subtotal: row.subtotal,
        discountAmount: row.discount_amount,
        freightAmount: row.freight_amount,
        otherCosts: row.other_costs,
        total: row.total,
        notes: row.notes,
        createdAt: row.created_at,
        items,
        receipts,
      },
      error: null,
    }
  }

  async findStatus(
    id: string,
  ): Promise<{ data: string | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("purchase_orders")
      .select("status")
      .eq("id", id)
      .maybeSingle()

    return { data: data?.status ?? null, error }
  }

  async create(
    order: TablesInsert<"purchase_orders">,
    items: Omit<
      TablesInsert<"purchase_order_items">,
      "purchase_order_id"
    >[],
  ): Promise<{
    data: { id: string; code: string } | null
    error: PostgrestError | null
  }> {
    const { data: created, error: createError } = await supabase
      .from("purchase_orders")
      .insert(order)
      .select("id, code")
      .single()

    if (createError || !created) {
      return { data: null, error: createError }
    }

    const itemRows = items.map((item) => ({
      ...item,
      purchase_order_id: created.id,
    }))

    const { error: itemsError } = await supabase
      .from("purchase_order_items")
      .insert(itemRows)

    if (itemsError) {
      await supabase.from("purchase_orders").delete().eq("id", created.id)
      return { data: null, error: itemsError }
    }

    return { data: { id: created.id, code: created.code }, error: null }
  }

  async update(
    id: string,
    patch: TablesUpdate<"purchase_orders">,
    items:
      | Omit<TablesInsert<"purchase_order_items">, "purchase_order_id">[]
      | null,
  ): Promise<{ data: { id: string } | null; error: PostgrestError | null }> {
    const { error: updateError } = await supabase
      .from("purchase_orders")
      .update(patch)
      .eq("id", id)

    if (updateError) {
      return { data: null, error: updateError }
    }

    if (items) {
      const { error: deleteError } = await supabase
        .from("purchase_order_items")
        .delete()
        .eq("purchase_order_id", id)

      if (deleteError) {
        return { data: null, error: deleteError }
      }

      const itemRows = items.map((item) => ({
        ...item,
        purchase_order_id: id,
      }))

      const { error: itemsError } = await supabase
        .from("purchase_order_items")
        .insert(itemRows)

      if (itemsError) {
        return { data: null, error: itemsError }
      }
    }

    return { data: { id }, error: null }
  }

  async cancel(
    id: string,
  ): Promise<{ data: { id: string } | null; error: PostgrestError | null }> {
    const { error } = await supabase
      .from("purchase_orders")
      .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
      .eq("id", id)

    if (error) {
      return { data: null, error }
    }

    return { data: { id }, error: null }
  }

  async summary(): Promise<{
    data: Record<string, number>
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("purchase_orders")
      .select("status")

    const counts: Record<string, number> = {}

    for (const row of data ?? []) {
      counts[row.status] = (counts[row.status] ?? 0) + 1
    }

    return { data: counts, error }
  }
}
