import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import type { Category } from "@/modules/products/schemas/category"

type CategoryRow = Tables<"product_categories">

type CategoryWithCountRow = CategoryRow & {
  products?: { count: number }[]
}

function toCategory(row: CategoryWithCountRow): Category {
  return {
    id: row.id,
    parentId: row.parent_id,
    name: row.name,
    description: row.description,
    isActive: row.is_active,
    productCount: row.products?.[0]?.count ?? 0,
    createdAt: row.created_at,
  }
}

export class ProductCategoriesRepository {
  async listWithCount(): Promise<{
    data: Category[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("product_categories")
      .select("*, products(count)")
      .order("name", { ascending: true })

    const rows = (data ?? []) as unknown as CategoryWithCountRow[]

    return { data: rows.map(toCategory), error }
  }

  async findById(
    id: string,
  ): Promise<{ data: Category | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("product_categories")
      .select("*, products(count)")
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return {
      data: toCategory(data as unknown as CategoryWithCountRow),
      error: null,
    }
  }

  async nameExists(
    parentId: string | null,
    name: string,
    ignoreId?: string,
  ): Promise<{ data: boolean; error: PostgrestError | null }> {
    let query = supabase
      .from("product_categories")
      .select("id")
      .ilike("name", name.trim())

    if (parentId === null) {
      query = query.is("parent_id", null)
    } else {
      query = query.eq("parent_id", parentId)
    }

    if (ignoreId) {
      query = query.neq("id", ignoreId)
    }

    const { data, error } = await query

    return { data: (data ?? []).length > 0, error }
  }

  async create(
    input: TablesInsert<"product_categories">,
  ): Promise<{ data: Category | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("product_categories")
      .insert(input)
      .select("id")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    return this.findById(data.id)
  }

  async update(
    id: string,
    input: TablesUpdate<"product_categories">,
  ): Promise<{ data: Category | null; error: PostgrestError | null }> {
    const { error } = await supabase
      .from("product_categories")
      .update(input)
      .eq("id", id)

    if (error) {
      return { data: null, error }
    }

    return this.findById(id)
  }

  async delete(
    id: string,
  ): Promise<{ data: null; error: PostgrestError | null }> {
    const { error } = await supabase
      .from("product_categories")
      .delete()
      .eq("id", id)

    return { data: null, error }
  }

  async countProducts(
    id: string,
  ): Promise<{ data: number; error: PostgrestError | null }> {
    const { count, error } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", id)

    return { data: count ?? 0, error }
  }

  async countChildren(
    id: string,
  ): Promise<{ data: number; error: PostgrestError | null }> {
    const { count, error } = await supabase
      .from("product_categories")
      .select("id", { count: "exact", head: true })
      .eq("parent_id", id)

    return { data: count ?? 0, error }
  }
}
