import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { Tables, TablesInsert } from "@/infra/supabase/database.types"
import type { FinancialOrigin } from "@/modules/finance/lib/financial-labels"
import type {
  FinancialTransaction,
} from "@/modules/finance/schemas/financial-transaction"

type TransactionRow = Tables<"financial_transactions"> & {
  financial_accounts: { name: string } | null
  financial_categories: { name: string } | null
}

export type ListTransactionsParams = {
  accountId: string | null
  categoryId: string | null
  origin: FinancialOrigin | null
  startDate: string | null
  endDate: string | null
  page: number
  pageSize: number
}

export type TransactionAmountRow = {
  account_id: string
  direction: "in" | "out"
  amount: number
  settled_at: string
}

function toTransaction(row: TransactionRow): FinancialTransaction {
  return {
    id: row.id,
    accountId: row.account_id,
    accountName: row.financial_accounts?.name ?? "—",
    direction: row.direction,
    amount: row.amount,
    settledAt: row.settled_at,
    competenceDate: row.competence_date,
    categoryId: row.category_id,
    categoryName: row.financial_categories?.name ?? null,
    description: row.description,
    origin: row.origin,
    originId: row.origin_id,
    relatedTransactionId: row.related_transaction_id,
    transferGroupId: row.transfer_group_id,
  }
}

export class FinancialTransactionsRepository {
  async list(
    params: ListTransactionsParams,
  ): Promise<{
    data: FinancialTransaction[]
    total: number
    error: PostgrestError | null
  }> {
    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    let query = supabase
      .from("financial_transactions")
      .select("*, financial_accounts(name), financial_categories(name)", {
        count: "exact",
      })

    if (params.accountId) {
      query = query.eq("account_id", params.accountId)
    }

    if (params.categoryId) {
      query = query.eq("category_id", params.categoryId)
    }

    if (params.origin) {
      query = query.eq("origin", params.origin)
    }

    if (params.startDate) {
      query = query.gte("settled_at", `${params.startDate}T00:00:00`)
    }

    if (params.endDate) {
      query = query.lt("settled_at", `${params.endDate}T23:59:59.999`)
    }

    const { data, error, count } = await query
      .order("settled_at", { ascending: false })
      .range(from, to)

    const rows = (data ?? []) as unknown as TransactionRow[]

    return { data: rows.map(toTransaction), total: count ?? 0, error }
  }

  async listAllAmounts(): Promise<{
    data: TransactionAmountRow[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("financial_transactions")
      .select("account_id, direction, amount, settled_at")

    return {
      data: (data ?? []) as unknown as TransactionAmountRow[],
      error,
    }
  }

  async create(
    input: TablesInsert<"financial_transactions">,
  ): Promise<{ data: FinancialTransaction | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("financial_transactions")
      .insert(input)
      .select("*, financial_accounts(name), financial_categories(name)")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toTransaction(data as unknown as TransactionRow), error: null }
  }

  async createMany(
    inputs: TablesInsert<"financial_transactions">[],
  ): Promise<{ error: PostgrestError | null }> {
    const { error } = await supabase.from("financial_transactions").insert(inputs)

    return { error }
  }
}
