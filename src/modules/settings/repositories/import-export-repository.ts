import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
} from "@/infra/supabase/database.types"

type ProductRow = Tables<"products">
type VariantRow = Tables<"product_variants">
type CustomerRow = Tables<"customers">
type SupplierRow = Tables<"suppliers">

export class ImportExportRepository {
  async listProducts(): Promise<{
    data: ProductRow[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("code", { ascending: true })

    return { data: data ?? [], error }
  }

  async listProductVariants(): Promise<{
    data: VariantRow[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("product_variants")
      .select("*")
      .order("sku", { ascending: true })

    return { data: data ?? [], error }
  }

  async listCustomers(): Promise<{
    data: CustomerRow[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .order("name", { ascending: true })

    return { data: data ?? [], error }
  }

  async listSuppliers(): Promise<{
    data: SupplierRow[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("suppliers")
      .select("*")
      .order("legal_name", { ascending: true })

    return { data: data ?? [], error }
  }

  async findCustomerByDocument(
    document: string,
  ): Promise<{ data: boolean; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("customers")
      .select("id")
      .eq("document", document)

    return { data: (data ?? []).length > 0, error }
  }

  async findCustomerByCode(
    code: string,
  ): Promise<{ data: boolean; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("customers")
      .select("id")
      .eq("code", code)

    return { data: (data ?? []).length > 0, error }
  }

  async findSupplierByDocument(
    document: string,
  ): Promise<{ data: boolean; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("suppliers")
      .select("id")
      .eq("document", document)

    return { data: (data ?? []).length > 0, error }
  }

  async insertCustomer(
    row: TablesInsert<"customers">,
  ): Promise<{ data: CustomerRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("customers")
      .insert(row)
      .select("*")
      .single()

    return { data, error }
  }

  async insertSupplier(
    row: TablesInsert<"suppliers">,
  ): Promise<{ data: SupplierRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("suppliers")
      .insert(row)
      .select("*")
      .single()

    return { data, error }
  }
}
