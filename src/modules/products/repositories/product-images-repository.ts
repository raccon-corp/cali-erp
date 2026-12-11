import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import type { ProductImage } from "@/modules/products/schemas/product-image"

type ImageRow = Tables<"product_images">

function toProductImage(row: ImageRow): ProductImage {
  return {
    id: row.id,
    productId: row.product_id,
    variantId: row.variant_id,
    url: row.url,
    storagePath: row.storage_path,
    isPrimary: row.is_primary,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
  }
}

export class ProductImagesRepository {
  async listByProduct(
    productId: string,
  ): Promise<{ data: ProductImage[]; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("product_images")
      .select("*")
      .eq("product_id", productId)
      .order("sort_order", { ascending: true })

    return { data: (data ?? []).map(toProductImage), error }
  }

  async findById(
    id: string,
  ): Promise<{ data: ProductImage | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("product_images")
      .select("*")
      .eq("id", id)
      .maybeSingle()

    return { data: data ? toProductImage(data) : null, error }
  }

  async create(
    row: TablesInsert<"product_images">,
  ): Promise<{ data: ProductImage | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("product_images")
      .insert(row)
      .select("*")
      .single()

    return { data: data ? toProductImage(data) : null, error }
  }

  async update(
    id: string,
    patch: TablesUpdate<"product_images">,
  ): Promise<{ data: ProductImage | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("product_images")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle()

    return { data: data ? toProductImage(data) : null, error }
  }

  async delete(
    id: string,
  ): Promise<{ data: null; error: PostgrestError | null }> {
    const { error } = await supabase
      .from("product_images")
      .delete()
      .eq("id", id)

    return { data: null, error }
  }

  async updateSortOrders(
    orderedIds: string[],
  ): Promise<{ data: null; error: PostgrestError | null }> {
    const results = await Promise.all(
      orderedIds.map((id, index) =>
        supabase
          .from("product_images")
          .update({ sort_order: index })
          .eq("id", id),
      ),
    )

    const error = results.find((result) => result.error)?.error ?? null

    return { data: null, error }
  }

  async upload(
    file: File,
    path: string,
  ): Promise<{ data: string | null; error: { message: string } | null }> {
    const { data, error } = await supabase.storage
      .from("product-images")
      .upload(path, file)

    return { data: data?.path ?? null, error }
  }

  async remove(
    storagePath: string,
  ): Promise<{ data: null; error: { message: string } | null }> {
    const { error } = await supabase.storage
      .from("product-images")
      .remove([storagePath])

    return { data: null, error }
  }

  getPublicUrl(storagePath: string): string {
    return supabase.storage
      .from("product-images")
      .getPublicUrl(storagePath).data.publicUrl
  }
}
