import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import type { Tax } from "@/modules/pricing/schemas/tax"

type TaxRow = Tables<"taxes">

function toTax(row: TaxRow): Tax {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    rate: row.rate,
    isPercentage: row.is_percentage,
    isActive: row.is_active,
    createdAt: row.created_at,
  }
}

export class TaxesRepository {
  async list(): Promise<{ data: Tax[]; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("taxes")
      .select("*")
      .order("name", { ascending: true })

    return { data: (data ?? []).map(toTax), error }
  }

  async findById(
    id: string,
  ): Promise<{ data: Tax | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("taxes")
      .select("*")
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toTax(data), error: null }
  }

  async nameExists(
    name: string,
    ignoreId?: string,
  ): Promise<{ data: boolean; error: PostgrestError | null }> {
    let query = supabase.from("taxes").select("id").ilike("name", name.trim())

    if (ignoreId) {
      query = query.neq("id", ignoreId)
    }

    const { data, error } = await query

    return { data: (data ?? []).length > 0, error }
  }

  async create(
    input: TablesInsert<"taxes">,
  ): Promise<{ data: Tax | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("taxes")
      .insert(input)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toTax(data), error: null }
  }

  async update(
    id: string,
    patch: TablesUpdate<"taxes">,
  ): Promise<{ data: Tax | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("taxes")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toTax(data), error: null }
  }

  async setActive(
    id: string,
    isActive: boolean,
  ): Promise<{ data: Tax | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("taxes")
      .update({ is_active: isActive })
      .eq("id", id)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toTax(data), error: null }
  }
}
