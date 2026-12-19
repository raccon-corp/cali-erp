import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { Tables } from "@/infra/supabase/database.types"
import type { FinancialCategory } from "@/modules/finance/schemas/financial-category"

type CategoryRow = Tables<"financial_categories">

function toCategory(row: CategoryRow): FinancialCategory {
  return {
    id: row.id,
    name: row.name,
    group: row.group,
    isActive: row.is_active,
  }
}

export class FinancialCategoriesRepository {
  async list(includeInactive = false): Promise<{
    data: FinancialCategory[]
    error: PostgrestError | null
  }> {
    let query = supabase
      .from("financial_categories")
      .select("*")
      .order("name", { ascending: true })

    if (!includeInactive) {
      query = query.eq("is_active", true)
    }

    const { data, error } = await query

    const rows = (data ?? []) as CategoryRow[]

    return { data: rows.map(toCategory), error }
  }
}
