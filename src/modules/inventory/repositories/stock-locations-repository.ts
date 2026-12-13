import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import type {
  StockLocation,
  StockLocationKind,
} from "@/modules/inventory/schemas/stock-location"

type LocationRow = Tables<"stock_locations">

function toStockLocation(row: LocationRow): StockLocation {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind as StockLocationKind,
    address: row.address,
    isActive: row.is_active,
    createdAt: row.created_at,
  }
}

export class StockLocationsRepository {
  async list(): Promise<{
    data: StockLocation[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("stock_locations")
      .select("*")
      .order("name", { ascending: true })

    return { data: (data ?? []).map(toStockLocation), error }
  }

  async findById(id: string): Promise<{
    data: StockLocation | null
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("stock_locations")
      .select("*")
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toStockLocation(data), error: null }
  }

  async nameExists(
    name: string,
    ignoreId?: string,
  ): Promise<{ data: boolean; error: PostgrestError | null }> {
    let query = supabase
      .from("stock_locations")
      .select("id")
      .ilike("name", name.trim())

    if (ignoreId) {
      query = query.neq("id", ignoreId)
    }

    const { data, error } = await query

    return { data: (data ?? []).length > 0, error }
  }

  async create(
    input: TablesInsert<"stock_locations">,
  ): Promise<{ data: LocationRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("stock_locations")
      .insert(input)
      .select("*")
      .single()

    return { data, error }
  }

  async update(
    id: string,
    patch: TablesUpdate<"stock_locations">,
  ): Promise<{ data: StockLocation | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("stock_locations")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toStockLocation(data), error: null }
  }

  async setActive(
    id: string,
    isActive: boolean,
  ): Promise<{ data: StockLocation | null; error: PostgrestError | null }> {
    return this.update(id, { is_active: isActive })
  }

  async delete(id: string): Promise<{ error: PostgrestError | null }> {
    const { error } = await supabase.from("stock_locations").delete().eq("id", id)

    return { error }
  }
}
