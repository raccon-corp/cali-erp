import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import type { Supplier } from "@/modules/purchases/schemas/supplier"

type SupplierRow = Tables<"suppliers">

function toSupplier(row: SupplierRow): Supplier {
  return {
    id: row.id,
    legalName: row.legal_name,
    tradeName: row.trade_name,
    document: row.document,
    email: row.email,
    phone: row.phone,
    contactName: row.contact_name,
    zipCode: row.zip_code,
    street: row.street,
    streetNumber: row.street_number,
    complement: row.complement,
    district: row.district,
    city: row.city,
    state: row.state,
    paymentTermsDays: row.payment_terms_days,
    notes: row.notes,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export type ListSuppliersParams = {
  search: string
  status: "all" | "active" | "inactive"
  page: number
  pageSize: number
}

export class SuppliersRepository {
  async list(
    params: ListSuppliersParams,
  ): Promise<{
    data: Supplier[]
    total: number
    error: PostgrestError | null
  }> {
    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    let query = supabase.from("suppliers").select("*", { count: "exact" })

    const term = params.search.trim()
    if (term) {
      query = query.or(
        `legal_name.ilike.%${term}%,trade_name.ilike.%${term}%,document.ilike.%${term}%`,
      )
    }

    if (params.status === "active") {
      query = query.eq("is_active", true)
    } else if (params.status === "inactive") {
      query = query.eq("is_active", false)
    }

    const { data, error, count } = await query
      .order("legal_name", { ascending: true })
      .range(from, to)

    return { data: (data ?? []).map(toSupplier), total: count ?? 0, error }
  }

  async findById(
    id: string,
  ): Promise<{ data: Supplier | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("suppliers")
      .select("*")
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toSupplier(data), error: null }
  }

  async listAll(): Promise<{
    data: Supplier[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("suppliers")
      .select("*")
      .order("legal_name", { ascending: true })

    return { data: (data ?? []).map(toSupplier), error }
  }

  async documentExists(
    document: string,
    ignoreId?: string,
  ): Promise<{ data: boolean; error: PostgrestError | null }> {
    const trimmed = document.trim()
    if (!trimmed) {
      return { data: false, error: null }
    }

    let query = supabase
      .from("suppliers")
      .select("id")
      .ilike("document", trimmed)

    if (ignoreId) {
      query = query.neq("id", ignoreId)
    }

    const { data, error } = await query

    return { data: (data ?? []).length > 0, error }
  }

  async create(
    input: TablesInsert<"suppliers">,
  ): Promise<{ data: SupplierRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("suppliers")
      .insert(input)
      .select("*")
      .single()

    return { data, error }
  }

  async update(
    id: string,
    patch: TablesUpdate<"suppliers">,
  ): Promise<{ data: Supplier | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("suppliers")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toSupplier(data), error: null }
  }

  async setActive(
    id: string,
    isActive: boolean,
  ): Promise<{ data: Supplier | null; error: PostgrestError | null }> {
    return this.update(id, { is_active: isActive })
  }
}
