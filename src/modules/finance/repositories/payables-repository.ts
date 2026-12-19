import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import { daysOverdue } from "@/modules/finance/lib/financial-status"
import type {
  PayableDetail,
  PayableInstallment,
  PayableListItem,
  PayablePayment,
} from "@/modules/finance/schemas/payable"

type PayableRow = Tables<"payables">
type InstallmentRow = Tables<"payable_installments">

type PayableListRow = PayableRow & {
  suppliers: { trade_name: string | null; legal_name: string } | null
  financial_categories: { name: string } | null
  payable_installments: {
    due_date: string
    status: Tables<"payable_installments">["status"]
    paid_amount: number
  }[]
}

type PaymentWithAccountRow = Tables<"payable_payments"> & {
  financial_accounts: { name: string } | null
}

export type ListPayablesParams = {
  search: string
  status: "all" | "open" | "overdue" | "paid" | "cancelled"
  supplierId: string | null
  categoryId: string | null
  dueStart: string | null
  dueEnd: string | null
  page: number
  pageSize: number
}

function resolveStatus(
  status: Tables<"payables">["status"],
  installments: PayableListRow["payable_installments"],
): PayableListItem["status"] {
  if (status === "open" || status === "partial") {
    const overdue = installments.some(
      (item) =>
        item.status !== "paid" &&
        item.status !== "cancelled" &&
        daysOverdue(item.due_date) > 0,
    )

    if (overdue) {
      return "overdue"
    }
  }

  return status
}

function toListItem(row: PayableListRow): PayableListItem {
  return {
    id: row.id,
    code: row.code,
    supplierId: row.supplier_id,
    supplierName:
      row.suppliers?.trade_name ?? row.suppliers?.legal_name ?? null,
    categoryId: row.category_id,
    categoryName: row.financial_categories?.name ?? null,
    origin: row.origin,
    description: row.description,
    documentDate: row.document_date,
    competenceDate: row.competence_date,
    totalAmount: row.total_amount,
    paidAmount: row.paid_amount,
    status: resolveStatus(row.status, row.payable_installments ?? []),
    createdAt: row.created_at,
  }
}

function toInstallment(row: InstallmentRow): PayableInstallment {
  return {
    id: row.id,
    number: row.number,
    dueDate: row.due_date,
    amount: row.amount,
    paidAmount: row.paid_amount,
    status: row.status,
    paidAt: row.paid_at,
  }
}

function toPayment(row: PaymentWithAccountRow): PayablePayment {
  return {
    id: row.id,
    installmentId: row.installment_id,
    accountId: row.account_id,
    accountName: row.financial_accounts?.name ?? null,
    amount: row.amount,
    interestAmount: row.interest_amount,
    fineAmount: row.fine_amount,
    discountAmount: row.discount_amount,
    paidAt: row.paid_at,
    notes: row.notes,
  }
}

const SELECT_LIST =
  "*, suppliers(trade_name, legal_name), financial_categories(name), payable_installments(due_date, status, paid_amount)"

export class PayablesRepository {
  async nextCode(): Promise<{ data: string | null; error: PostgrestError | null }> {
    const { data, error } = await supabase.rpc("next_code", {
      p_entity: "payable",
      p_prefix: "CP-",
    })

    return { data: typeof data === "string" ? data : null, error }
  }

  async list(params: ListPayablesParams): Promise<{
    data: PayableListItem[]
    total: number
    error: PostgrestError | null
  }> {
    const needsMemory =
      params.status === "overdue" ||
      Boolean(params.dueStart) ||
      Boolean(params.dueEnd)

    if (needsMemory) {
      return this.listInMemory(params)
    }

    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    let query = supabase.from("payables").select(SELECT_LIST, { count: "exact" })

    if (params.supplierId) {
      query = query.eq("supplier_id", params.supplierId)
    }

    if (params.categoryId) {
      query = query.eq("category_id", params.categoryId)
    }

    const search = params.search.trim()
    if (search) {
      query = query.or(`code.ilike.%${search}%,description.ilike.%${search}%`)
    }

    if (params.status !== "all") {
      query = query.eq("status", params.status)
    }

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, to)

    const rows = (data ?? []) as unknown as PayableListRow[]

    return { data: rows.map(toListItem), total: count ?? 0, error }
  }

  private async listInMemory(
    params: ListPayablesParams,
  ): Promise<{
    data: PayableListItem[]
    total: number
    error: PostgrestError | null
  }> {
    let query = supabase.from("payables").select(SELECT_LIST)

    if (params.supplierId) {
      query = query.eq("supplier_id", params.supplierId)
    }

    if (params.categoryId) {
      query = query.eq("category_id", params.categoryId)
    }

    const search = params.search.trim()
    if (search) {
      query = query.or(`code.ilike.%${search}%,description.ilike.%${search}%`)
    }

    if (params.status === "overdue") {
      query = query.in("status", ["open", "partial"])
    } else if (params.status !== "all") {
      query = query.eq("status", params.status)
    }

    const { data, error } = await query
      .order("created_at", { ascending: false })
      .limit(1000)

    let rows = (data ?? []) as unknown as PayableListRow[]

    if (params.status === "overdue") {
      rows = rows.filter(
        (row) =>
          resolveStatus(row.status, row.payable_installments ?? []) ===
          "overdue",
      )
    }

    if (params.dueStart || params.dueEnd) {
      rows = rows.filter((row) =>
        (row.payable_installments ?? []).some((item) => {
          const due = item.due_date
          const afterStart = !params.dueStart || due >= params.dueStart
          const beforeEnd = !params.dueEnd || due <= params.dueEnd
          return afterStart && beforeEnd
        }),
      )
    }

    const start = (params.page - 1) * params.pageSize

    return {
      data: rows.slice(start, start + params.pageSize).map(toListItem),
      total: rows.length,
      error,
    }
  }

  async listOpenInstallments(): Promise<{
    data: { due_date: string; remaining: number }[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("payable_installments")
      .select("due_date, amount, paid_amount")
      .in("status", ["open", "partial"])

    const rows = (data ?? []) as unknown as {
      due_date: string
      amount: number
      paid_amount: number
    }[]

    return {
      data: rows.map((row) => ({
        due_date: row.due_date,
        remaining: row.amount - row.paid_amount,
      })),
      error,
    }
  }

  async findById(
    id: string,
  ): Promise<{ data: PayableDetail | null; error: PostgrestError | null }> {
    const { data: header, error: headerError } = await supabase
      .from("payables")
      .select("*, suppliers(trade_name, legal_name), financial_categories(name)")
      .eq("id", id)
      .maybeSingle()

    if (headerError) {
      return { data: null, error: headerError }
    }

    if (!header) {
      return { data: null, error: null }
    }

    const [installmentsResult, paymentsResult] = await Promise.all([
      supabase
        .from("payable_installments")
        .select("*")
        .eq("payable_id", id)
        .order("number", { ascending: true }),
      supabase
        .from("payable_payments")
        .select("*, financial_accounts(name)")
        .eq("payable_id", id)
        .order("paid_at", { ascending: false }),
    ])

    if (installmentsResult.error) {
      return { data: null, error: installmentsResult.error }
    }

    if (paymentsResult.error) {
      return { data: null, error: paymentsResult.error }
    }

    const head = header as unknown as PayableListRow

    return {
      data: {
        id: head.id,
        code: head.code,
        supplierId: head.supplier_id,
        supplierName:
          head.suppliers?.trade_name ?? head.suppliers?.legal_name ?? null,
        categoryId: head.category_id,
        categoryName: head.financial_categories?.name ?? null,
        origin: head.origin,
        description: head.description,
        documentDate: head.document_date,
        competenceDate: head.competence_date,
        totalAmount: head.total_amount,
        paidAmount: head.paid_amount,
        status: head.status,
        notes: head.notes,
        cancelledAt: head.cancelled_at,
        createdAt: head.created_at,
        installments: (installmentsResult.data ?? []).map((row) =>
          toInstallment(row as unknown as InstallmentRow),
        ),
        payments: (paymentsResult.data ?? []).map((row) =>
          toPayment(row as unknown as PaymentWithAccountRow),
        ),
      },
      error: null,
    }
  }

  async create(
    header: TablesInsert<"payables">,
    installments: Omit<TablesInsert<"payable_installments">, "payable_id">[],
  ): Promise<{ data: { id: string } | null; error: PostgrestError | null }> {
    const { data: created, error: createError } = await supabase
      .from("payables")
      .insert(header)
      .select("id")
      .single()

    if (createError || !created) {
      return { data: null, error: createError }
    }

    const { error: installmentsError } = await supabase
      .from("payable_installments")
      .insert(
        installments.map((item) => ({ ...item, payable_id: created.id })),
      )

    if (installmentsError) {
      return { data: null, error: installmentsError }
    }

    return { data: { id: created.id }, error: null }
  }

  async update(
    id: string,
    patch: TablesUpdate<"payables">,
  ): Promise<{ data: PayableRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("payables")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle()

    return { data, error }
  }

  async cancel(id: string): Promise<{ error: PostgrestError | null }> {
    const { error: headerError } = await supabase
      .from("payables")
      .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
      .eq("id", id)

    if (headerError) {
      return { error: headerError }
    }

    const { error: installmentsError } = await supabase
      .from("payable_installments")
      .update({ status: "cancelled" })
      .eq("payable_id", id)
      .in("status", ["open", "partial", "overdue"])

    return { error: installmentsError }
  }
}
