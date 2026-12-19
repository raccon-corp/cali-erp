import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import { callRpc } from "@/infra/rpc"
import type { Json } from "@/infra/supabase/database.types"
import type { Result } from "@/lib/result"
import type { PurchaseReceiptListItem } from "@/modules/purchases/schemas/purchase-receipt"

type ReceiptListRow = {
  id: string
  code: string
  purchase_order_id: string
  received_at: string
  invoice_number: string | null
  total: number
  purchase_orders: {
    code: string
    suppliers: { legal_name: string; trade_name: string | null } | null
  } | null
  purchase_receipt_items: { count: number }[]
}

export type ListReceiptsParams = {
  page: number
  pageSize: number
}

export type ReceivePurchasePayload = Json

export class PurchaseReceiptsRepository {
  async nextCode(): Promise<{ data: string | null; error: PostgrestError | null }> {
    const { data, error } = await supabase.rpc("next_code", {
      p_entity: "purchase_receipt",
      p_prefix: "RC-",
    })

    return { data: typeof data === "string" ? data : null, error }
  }

  async payableCode(): Promise<{ data: string | null; error: PostgrestError | null }> {
    const { data, error } = await supabase.rpc("next_code", {
      p_entity: "payable",
      p_prefix: "CP-",
    })

    return { data: typeof data === "string" ? data : null, error }
  }

  async list(
    params: ListReceiptsParams,
  ): Promise<{
    data: PurchaseReceiptListItem[]
    total: number
    error: PostgrestError | null
  }> {
    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    const { data, error, count } = await supabase
      .from("purchase_receipts")
      .select(
        "id, code, purchase_order_id, received_at, invoice_number, total, purchase_orders!inner(code, suppliers!inner(legal_name, trade_name)), purchase_receipt_items(count)",
        { count: "exact" },
      )
      .order("received_at", { ascending: false })
      .range(from, to)

    const rows = (data ?? []) as unknown as ReceiptListRow[]

    return {
      data: rows.map((row) => ({
        id: row.id,
        code: row.code,
        purchaseOrderId: row.purchase_order_id,
        orderCode: row.purchase_orders?.code ?? "—",
        supplierName:
          row.purchase_orders?.suppliers?.trade_name ??
          row.purchase_orders?.suppliers?.legal_name ??
          "—",
        receivedAt: row.received_at,
        invoiceNumber: row.invoice_number,
        total: row.total,
        itemsCount: row.purchase_receipt_items?.[0]?.count ?? 0,
      })),
      total: count ?? 0,
      error,
    }
  }

  async receive(
    payload: ReceivePurchasePayload,
  ): Promise<Result<{ receiptId: string; code: string }>> {
    const result = await callRpc<{ receipt_id?: string; code?: string }>(
      "receive_purchase",
      payload,
    )

    if (result.error) {
      return result
    }

    return {
      error: false,
      data: {
        receiptId: result.data.receipt_id ?? "",
        code: result.data.code ?? "",
      },
    }
  }
}
