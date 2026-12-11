import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { Tables } from "@/infra/supabase/database.types"
import type { Supplier } from "@/modules/products/schemas/product-supplier"

type SupplierRow = Tables<"suppliers">
type SupplierSummary = Pick<
  SupplierRow,
  "id" | "legal_name" | "trade_name" | "document" | "is_active"
>

function toSupplier(row: SupplierSummary): Supplier {
  return {
    id: row.id,
    legalName: row.legal_name,
    tradeName: row.trade_name,
    document: row.document,
    isActive: row.is_active,
  }
}

export class SuppliersRepository {
  async listActive(): Promise<{
    data: Supplier[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("suppliers")
      .select("id, legal_name, trade_name, document, is_active")
      .eq("is_active", true)
      .order("legal_name", { ascending: true })

    return { data: (data ?? []).map(toSupplier), error }
  }
}
