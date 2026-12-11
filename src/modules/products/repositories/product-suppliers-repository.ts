import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { Tables, TablesInsert } from "@/infra/supabase/database.types"
import type { ProductSupplierLink } from "@/modules/products/schemas/product-supplier"

type ProductSupplierRow = Tables<"product_suppliers">

type SupplierNameRow = {
  id: string
  legal_name: string
  trade_name: string | null
}

type LinkRow = ProductSupplierRow & {
  suppliers: SupplierNameRow
}

function toLink(row: LinkRow): ProductSupplierLink {
  return {
    id: row.id,
    variantId: row.variant_id,
    supplierId: row.supplier_id,
    supplierName: row.suppliers?.legal_name ?? null,
    supplierSku: row.supplier_sku,
    lastCost: row.last_cost,
    leadTimeDays: row.lead_time_days,
    isPreferred: row.is_preferred,
    createdAt: row.created_at,
  }
}

export class ProductSuppliersRepository {
  async listByProduct(
    productId: string,
  ): Promise<{ data: ProductSupplierLink[]; error: PostgrestError | null }> {
    const { data: variants, error: variantsError } = await supabase
      .from("product_variants")
      .select("id")
      .eq("product_id", productId)

    if (variantsError) {
      return { data: [], error: variantsError }
    }

    const variantIds = (variants ?? []).map((variant) => variant.id)

    if (variantIds.length === 0) {
      return { data: [], error: null }
    }

    const { data, error } = await supabase
      .from("product_suppliers")
      .select("*, suppliers(id, legal_name, trade_name)")
      .in("variant_id", variantIds)
      .order("created_at", { ascending: true })

    const rows = (data ?? []) as unknown as LinkRow[]

    return { data: rows.map(toLink), error }
  }

  async link(
    input: TablesInsert<"product_suppliers">,
  ): Promise<{ data: ProductSupplierLink | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("product_suppliers")
      .insert(input)
      .select("*, suppliers(id, legal_name, trade_name)")
      .single()

    return {
      data: data ? toLink(data as unknown as LinkRow) : null,
      error,
    }
  }

  async unlink(
    id: string,
  ): Promise<{ data: null; error: PostgrestError | null }> {
    const { error } = await supabase
      .from("product_suppliers")
      .delete()
      .eq("id", id)

    return { data: null, error }
  }

  async setPreferred(
    id: string,
  ): Promise<{ data: ProductSupplierLink | null; error: PostgrestError | null }> {
    const { data: current, error: findError } = await supabase
      .from("product_suppliers")
      .select("*")
      .eq("id", id)
      .maybeSingle()

    if (findError || !current) {
      return { data: null, error: findError }
    }

    const { error: unsetError } = await supabase
      .from("product_suppliers")
      .update({ is_preferred: false })
      .eq("variant_id", current.variant_id)
      .neq("id", id)

    if (unsetError) {
      return { data: null, error: unsetError }
    }

    const { data, error } = await supabase
      .from("product_suppliers")
      .update({ is_preferred: true })
      .eq("id", id)
      .select("*, suppliers(id, legal_name, trade_name)")
      .maybeSingle()

    return {
      data: data ? toLink(data as unknown as LinkRow) : null,
      error,
    }
  }

  async findById(
    id: string,
  ): Promise<{ data: ProductSupplierLink | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("product_suppliers")
      .select("*, suppliers(id, legal_name, trade_name)")
      .eq("id", id)
      .maybeSingle()

    return {
      data: data ? toLink(data as unknown as LinkRow) : null,
      error,
    }
  }
}
