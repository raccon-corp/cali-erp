import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import { daysOverdue } from "@/modules/finance/lib/financial-status"
import type {
  CardReceivableListItem,
  ReceivableDetail,
  ReceivableInstallment,
  ReceivableListItem,
  ReceivablePayment,
  ReceivableSettlement,
} from "@/modules/finance/schemas/receivable"

type ReceivableRow = Tables<"receivables">
type InstallmentRow = Tables<"receivable_installments">

type ReceivableListRow = ReceivableRow & {
  customers: { name: string; trade_name: string | null } | null
  financial_categories: { name: string } | null
  receivable_installments: {
    due_date: string
    status: Tables<"receivable_installments">["status"]
  }[]
}

type PaymentWithAccountRow = Tables<"receivable_payments"> & {
  financial_accounts: { name: string } | null
}

type SettlementWithAccountRow = Tables<"receivable_settlements"> & {
  financial_accounts: { name: string } | null
}

type CardReceivableRow = InstallmentRow & {
  receivables: {
    code: string
    customer_id: string | null
    status: Tables<"receivables">["status"]
    customers: { name: string; trade_name: string | null } | null
  } | null
}

export type ListReceivablesParams = {
  search: string
  status: "all" | "open" | "overdue" | "paid" | "cancelled"
  customerId: string | null
  categoryId: string | null
  dueStart: string | null
  dueEnd: string | null
  page: number
  pageSize: number
}

export type ListCardReceivablesParams = {
  page: number
  pageSize: number
}

function resolveStatus(
  status: Tables<"receivables">["status"],
  installments: ReceivableListRow["receivable_installments"],
): ReceivableListItem["status"] {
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

function toListItem(row: ReceivableListRow): ReceivableListItem {
  return {
    id: row.id,
    code: row.code,
    customerId: row.customer_id,
    customerName:
      row.customers?.trade_name ?? row.customers?.name ?? null,
    categoryId: row.category_id,
    categoryName: row.financial_categories?.name ?? null,
    origin: row.origin,
    description: row.description,
    documentDate: row.document_date,
    competenceDate: row.competence_date,
    totalAmount: row.total_amount,
    paidAmount: row.paid_amount,
    status: resolveStatus(row.status, row.receivable_installments ?? []),
    createdAt: row.created_at,
  }
}

function toInstallment(row: InstallmentRow): ReceivableInstallment {
  return {
    id: row.id,
    number: row.number,
    kind: row.kind,
    dueDate: row.due_date,
    expectedSettlementDate: row.expected_settlement_date,
    amount: row.amount,
    paidAmount: row.paid_amount,
    feePercent: row.fee_percent,
    feeAmount: row.fee_amount,
    netAmount: row.net_amount,
    status: row.status,
    paidAt: row.paid_at,
    settledAt: row.settled_at,
    settlementAccountId: row.settlement_account_id,
  }
}

function toPayment(row: PaymentWithAccountRow): ReceivablePayment {
  return {
    id: row.id,
    installmentId: row.installment_id,
    accountId: row.account_id,
    accountName: row.financial_accounts?.name ?? null,
    amount: row.amount,
    interestAmount: row.interest_amount,
    fineAmount: row.fine_amount,
    discountAmount: row.discount_amount,
    receivedAt: row.received_at,
    notes: row.notes,
  }
}

function toSettlement(row: SettlementWithAccountRow): ReceivableSettlement {
  return {
    id: row.id,
    installmentId: row.installment_id,
    accountId: row.account_id,
    accountName: row.financial_accounts?.name ?? "—",
    amount: row.amount,
    settledAt: row.settled_at,
    notes: row.notes,
  }
}

function toCardListItem(row: CardReceivableRow): CardReceivableListItem {
  return {
    id: row.id,
    receivableId: row.receivable_id,
    code: row.receivables?.code ?? "—",
    customerName:
      row.receivables?.customers?.trade_name ??
      row.receivables?.customers?.name ??
      null,
    number: row.number,
    amount: row.amount,
    netAmount: row.net_amount,
    feePercent: row.fee_percent,
    expectedSettlementDate: row.expected_settlement_date,
    status: row.status,
    paidAmount: row.paid_amount,
    settledAt: row.settled_at,
    settlementAccountId: row.settlement_account_id,
  }
}

const SELECT_LIST =
  "*, customers(name, trade_name), financial_categories(name), receivable_installments(due_date, status)"

export class ReceivablesRepository {
  async nextCode(): Promise<{ data: string | null; error: PostgrestError | null }> {
    const { data, error } = await supabase.rpc("next_code", {
      p_entity: "receivable",
      p_prefix: "CR-",
    })

    return { data: typeof data === "string" ? data : null, error }
  }

  async list(params: ListReceivablesParams): Promise<{
    data: ReceivableListItem[]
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

    let query = supabase.from("receivables").select(SELECT_LIST, { count: "exact" })

    if (params.customerId) {
      query = query.eq("customer_id", params.customerId)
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

    const rows = (data ?? []) as unknown as ReceivableListRow[]

    return { data: rows.map(toListItem), total: count ?? 0, error }
  }

  private async listInMemory(
    params: ListReceivablesParams,
  ): Promise<{
    data: ReceivableListItem[]
    total: number
    error: PostgrestError | null
  }> {
    let query = supabase.from("receivables").select(SELECT_LIST)

    if (params.customerId) {
      query = query.eq("customer_id", params.customerId)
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

    let rows = (data ?? []) as unknown as ReceivableListRow[]

    if (params.status === "overdue") {
      rows = rows.filter(
        (row) =>
          resolveStatus(row.status, row.receivable_installments ?? []) ===
          "overdue",
      )
    }

    if (params.dueStart || params.dueEnd) {
      rows = rows.filter((row) =>
        (row.receivable_installments ?? []).some((item) => {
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

  async listCard(
    params: ListCardReceivablesParams,
  ): Promise<{
    data: CardReceivableListItem[]
    total: number
    error: PostgrestError | null
  }> {
    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    const { data, error, count } = await supabase
      .from("receivable_installments")
      .select("*, receivables(code, customer_id, status, customers(name, trade_name))", {
        count: "exact",
      })
      .eq("kind", "credit")
      .order("expected_settlement_date", { ascending: true, nullsFirst: false })
      .range(from, to)

    const rows = (data ?? []) as unknown as CardReceivableRow[]

    return { data: rows.map(toCardListItem), total: count ?? 0, error }
  }

  async listOpenInstallments(): Promise<{
    data: { due_date: string; remaining: number }[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("receivable_installments")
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

  async totalReceived(): Promise<{
    data: number
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("receivables")
      .select("paid_amount")

    const total = (data ?? []).reduce(
      (acc, row) => acc + (row.paid_amount ?? 0),
      0,
    )

    return { data: total, error }
  }

  async findById(
    id: string,
  ): Promise<{ data: ReceivableDetail | null; error: PostgrestError | null }> {
    const { data: header, error: headerError } = await supabase
      .from("receivables")
      .select("*, customers(name, trade_name), financial_categories(name)")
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
        .from("receivable_installments")
        .select("*")
        .eq("receivable_id", id)
        .order("number", { ascending: true }),
      supabase
        .from("receivable_payments")
        .select("*, financial_accounts(name)")
        .eq("receivable_id", id)
        .order("received_at", { ascending: false }),
    ])

    if (installmentsResult.error) {
      return { data: null, error: installmentsResult.error }
    }

    if (paymentsResult.error) {
      return { data: null, error: paymentsResult.error }
    }

    const installmentIds = (installmentsResult.data ?? []).map(
      (item) => item.id,
    )

    let settlements: SettlementWithAccountRow[] = []

    if (installmentIds.length > 0) {
      const settlementsResult2 = await supabase
        .from("receivable_settlements")
        .select("*, financial_accounts(name)")
        .in("installment_id", installmentIds)
        .order("settled_at", { ascending: false })

      if (settlementsResult2.error) {
        return { data: null, error: settlementsResult2.error }
      }

      settlements = (settlementsResult2.data ??
        []) as unknown as SettlementWithAccountRow[]
    }

    const head = header as unknown as ReceivableListRow

    return {
      data: {
        id: head.id,
        code: head.code,
        customerId: head.customer_id,
        customerName:
          head.customers?.trade_name ?? head.customers?.name ?? null,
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
        settlements: settlements.map(toSettlement),
      },
      error: null,
    }
  }

  async create(
    header: TablesInsert<"receivables">,
    installments: Omit<TablesInsert<"receivable_installments">, "receivable_id">[],
  ): Promise<{ data: { id: string } | null; error: PostgrestError | null }> {
    const { data: created, error: createError } = await supabase
      .from("receivables")
      .insert(header)
      .select("id")
      .single()

    if (createError || !created) {
      return { data: null, error: createError }
    }

    const { error: installmentsError } = await supabase
      .from("receivable_installments")
      .insert(
        installments.map((item) => ({ ...item, receivable_id: created.id })),
      )

    if (installmentsError) {
      return { data: null, error: installmentsError }
    }

    return { data: { id: created.id }, error: null }
  }

  async update(
    id: string,
    patch: TablesUpdate<"receivables">,
  ): Promise<{ data: ReceivableRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("receivables")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle()

    return { data, error }
  }

  async cancel(id: string): Promise<{ error: PostgrestError | null }> {
    const { error: headerError } = await supabase
      .from("receivables")
      .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
      .eq("id", id)

    if (headerError) {
      return { error: headerError }
    }

    const { error: installmentsError } = await supabase
      .from("receivable_installments")
      .update({ status: "cancelled" })
      .eq("receivable_id", id)
      .in("status", ["open", "partial", "overdue"])

    return { error: installmentsError }
  }
}
