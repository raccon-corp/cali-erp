import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import type { FinancialAccount } from "@/modules/finance/schemas/financial-account"

type AccountRow = Tables<"financial_accounts">

function toAccount(row: AccountRow): FinancialAccount {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    bank: row.bank,
    agency: row.agency,
    accountNumber: row.account_number,
    pixKey: row.pix_key,
    openingBalance: row.opening_balance,
    isActive: row.is_active,
    sortOrder: row.sort_order,
  }
}

export class FinancialAccountsRepository {
  async list(includeInactive = false): Promise<{
    data: FinancialAccount[]
    error: PostgrestError | null
  }> {
    let query = supabase
      .from("financial_accounts")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true })

    if (!includeInactive) {
      query = query.eq("is_active", true)
    }

    const { data, error } = await query

    const rows = (data ?? []) as AccountRow[]

    return { data: rows.map(toAccount), error }
  }

  async findById(
    id: string,
  ): Promise<{ data: FinancialAccount | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("financial_accounts")
      .select("*")
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toAccount(data as AccountRow), error: null }
  }

  async create(
    input: TablesInsert<"financial_accounts">,
  ): Promise<{ data: FinancialAccount | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("financial_accounts")
      .insert(input)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toAccount(data as AccountRow), error: null }
  }

  async update(
    id: string,
    patch: TablesUpdate<"financial_accounts">,
  ): Promise<{ data: FinancialAccount | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("financial_accounts")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toAccount(data as AccountRow), error: null }
  }

  async setActive(
    id: string,
    isActive: boolean,
  ): Promise<{ data: FinancialAccount | null; error: PostgrestError | null }> {
    return this.update(id, { is_active: isActive })
  }
}
