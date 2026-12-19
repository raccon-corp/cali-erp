import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import type {
  Customer,
  CustomerListItem,
  CustomerNote,
  CustomerPurchase,
  CustomerSegment,
  CustomerSegmentRef,
} from "@/modules/customers/schemas/customer"

type CustomerRow = Tables<"customers">

type CustomerListRow = CustomerRow & {
  customer_segment_members: {
    customer_segments: { id: string; name: string } | null
  }[]
}

type SegmentRow = Tables<"customer_segments"> & {
  customer_segment_members: { count: number }[]
}

function toCustomer(row: CustomerRow): Customer {
  return {
    id: row.id,
    code: row.code,
    type: row.type,
    name: row.name,
    tradeName: row.trade_name,
    document: row.document,
    email: row.email,
    phone: row.phone,
    mobile: row.mobile,
    birthDate: row.birth_date,
    zipCode: row.zip_code,
    street: row.street,
    streetNumber: row.street_number,
    complement: row.complement,
    district: row.district,
    city: row.city,
    state: row.state,
    notes: row.notes,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function toListItem(row: CustomerListRow): CustomerListItem {
  const segments: CustomerSegmentRef[] = (row.customer_segment_members ?? [])
    .filter((member) => member.customer_segments)
    .map((member) => ({
      id: member.customer_segments!.id,
      name: member.customer_segments!.name,
    }))

  return { ...toCustomer(row), segments }
}

export type ListCustomersParams = {
  search: string
  type: "all" | "person" | "company"
  status: "all" | "active" | "inactive"
  page: number
  pageSize: number
}

const LIST_SELECT =
  "*, customer_segment_members(customer_segments(id, name))"

export class CustomersRepository {
  async nextCode(): Promise<{ data: string | null; error: PostgrestError | null }> {
    const { data, error } = await supabase.rpc("next_code", {
      p_entity: "customer",
      p_prefix: "CLI-",
    })

    return { data: typeof data === "string" ? data : null, error }
  }

  async list(params: ListCustomersParams): Promise<{
    data: CustomerListItem[]
    total: number
    error: PostgrestError | null
  }> {
    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    let query = supabase
      .from("customers")
      .select(LIST_SELECT, { count: "exact" })

    if (params.search.trim()) {
      const term = `%${params.search.trim()}%`
      query = query.or(
        `name.ilike.${term},document.ilike.${term},code.ilike.${term},email.ilike.${term}`,
      )
    }
    if (params.type !== "all") {
      query = query.eq("type", params.type)
    }
    if (params.status !== "all") {
      query = query.eq("is_active", params.status === "active")
    }

    const { data, error, count } = await query
      .order("name", { ascending: true })
      .range(from, to)

    return {
      data: ((data ?? []) as unknown as CustomerListRow[]).map(toListItem),
      total: count ?? 0,
      error,
    }
  }

  async search(term: string, limit = 10): Promise<{
    data: Customer[]
    error: PostgrestError | null
  }> {
    let query = supabase
      .from("customers")
      .select("*")
      .eq("is_active", true)
      .limit(limit)

    if (term.trim()) {
      const like = `%${term.trim()}%`
      query = query.or(`name.ilike.${like},document.ilike.${like},code.ilike.${like}`)
    }

    const { data, error } = await query.order("name", { ascending: true })

    return { data: ((data ?? []) as CustomerRow[]).map(toCustomer), error }
  }

  async findById(id: string): Promise<{
    data: Customer | null
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toCustomer(data), error: null }
  }

  async listSegmentsByCustomer(
    customerId: string,
  ): Promise<{ data: CustomerSegmentRef[]; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("customer_segment_members")
      .select("customer_segments(id, name)")
      .eq("customer_id", customerId)

    if (error) {
      return { data: [], error }
    }

    const members = (data ?? []) as unknown as {
      customer_segments: { id: string; name: string } | null
    }[]

    return {
      data: members
        .filter((member) => member.customer_segments)
        .map((member) => ({
          id: member.customer_segments!.id,
          name: member.customer_segments!.name,
        })),
      error: null,
    }
  }

  async setCustomerSegments(
    customerId: string,
    segmentIds: string[],
  ): Promise<{ error: PostgrestError | null }> {
    const { error: deleteError } = await supabase
      .from("customer_segment_members")
      .delete()
      .eq("customer_id", customerId)

    if (deleteError) {
      return { error: deleteError }
    }

    if (segmentIds.length === 0) {
      return { error: null }
    }

    const { error } = await supabase.from("customer_segment_members").insert(
      segmentIds.map((segmentId) => ({
        customer_id: customerId,
        segment_id: segmentId,
      })),
    )

    return { error }
  }

  async listNotes(customerId: string): Promise<{
    data: CustomerNote[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("customer_notes")
      .select("*")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false })

    if (error) {
      return { data: [], error }
    }

    const rows = data ?? []

    return {
      data: rows.map((row) => ({
        id: row.id,
        customerId: row.customer_id,
        note: row.note,
        createdBy: row.created_by,
        createdAt: row.created_at,
      })),
      error: null,
    }
  }

  async addNote(
    customerId: string,
    note: string,
    createdBy: string | null,
  ): Promise<{ data: CustomerNote | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("customer_notes")
      .insert({ customer_id: customerId, note, created_by: createdBy })
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    return {
      data: {
        id: data.id,
        customerId: data.customer_id,
        note: data.note,
        createdBy: data.created_by,
        createdAt: data.created_at,
      },
      error: null,
    }
  }

  async listPurchases(customerId: string): Promise<{
    data: CustomerPurchase[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("sales")
      .select("id, code, sale_date, total, status")
      .eq("customer_id", customerId)
      .order("sale_date", { ascending: false })
      .limit(100)

    if (error) {
      return { data: [], error }
    }

    const rows = data ?? []

    return {
      data: rows.map((row) => ({
        saleId: row.id,
        code: row.code,
        saleDate: row.sale_date,
        total: row.total,
        status: row.status,
      })),
      error: null,
    }
  }

  async create(
    input: TablesInsert<"customers">,
  ): Promise<{ data: Customer | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("customers")
      .insert(input)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toCustomer(data), error: null }
  }

  async update(
    id: string,
    patch: TablesUpdate<"customers">,
  ): Promise<{ data: Customer | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("customers")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toCustomer(data), error: null }
  }

  async setActive(
    id: string,
    isActive: boolean,
  ): Promise<{ data: Customer | null; error: PostgrestError | null }> {
    return this.update(id, { is_active: isActive })
  }

  async listSegments(): Promise<{
    data: CustomerSegment[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("customer_segments")
      .select("*, customer_segment_members(count)")
      .order("name", { ascending: true })

    if (error) {
      return { data: [], error }
    }

    const rows = (data ?? []) as unknown as SegmentRow[]

    return {
      data: rows.map((row) => ({
        id: row.id,
        name: row.name,
        description: row.description,
        isActive: row.is_active,
        memberCount: row.customer_segment_members?.[0]?.count ?? 0,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      error: null,
    }
  }

  async listActiveSegments(): Promise<{
    data: { id: string; name: string }[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("customer_segments")
      .select("id, name")
      .eq("is_active", true)
      .order("name", { ascending: true })

    if (error) {
      return { data: [], error }
    }

    return { data: (data ?? []) as { id: string; name: string }[], error: null }
  }

  async createSegment(
    input: TablesInsert<"customer_segments">,
  ): Promise<{ data: CustomerSegment | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("customer_segments")
      .insert(input)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    return {
      data: {
        id: data.id,
        name: data.name,
        description: data.description,
        isActive: data.is_active,
        memberCount: 0,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      },
      error: null,
    }
  }

  async updateSegment(
    id: string,
    patch: TablesUpdate<"customer_segments">,
  ): Promise<{ data: CustomerSegment | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("customer_segments")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    const members = await supabase
      .from("customer_segment_members")
      .select("id", { count: "exact", head: true })
      .eq("segment_id", id)

    return {
      data: {
        id: data.id,
        name: data.name,
        description: data.description,
        isActive: data.is_active,
        memberCount: members.count ?? 0,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      },
      error: null,
    }
  }

  async setSegmentActive(
    id: string,
    isActive: boolean,
  ): Promise<{ data: CustomerSegment | null; error: PostgrestError | null }> {
    return this.updateSegment(id, { is_active: isActive })
  }
}
