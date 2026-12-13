import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import type {
  ProductDetail,
  ProductListItem,
} from "@/modules/products/schemas/product"
import type { ProductImage } from "@/modules/products/schemas/product-image"
import type { Variant } from "@/modules/products/schemas/variant"

type ProductRow = Tables<"products">
type VariantRow = Tables<"product_variants">
type ImageRow = Tables<"product_images">

export type ProductDetailData = Omit<ProductDetail, "suppliers">

export type ListProductsParams = {
  search: string
  categoryId: string | null
  status: "all" | "active" | "inactive"
  page: number
  pageSize: number
}

type StockItemRow = {
  quantity: number
  reserved_quantity: number
}

type ListVariantRow = {
  id: string
  sku: string
  barcode: string | null
  sale_price: number
  min_stock: number
  max_stock: number
  is_active: boolean
  stock_items: StockItemRow[]
}

type ListImageRow = {
  url: string | null
  is_primary: boolean
  variant_id: string | null
  sort_order: number
}

type CategoryNameRow = {
  id: string
  name: string
}

type ProductListRow = ProductRow & {
  product_categories: CategoryNameRow | null
  product_images: ListImageRow[]
  product_variants: ListVariantRow[]
}

type VariantWithStockRow = VariantRow & {
  stock_items: StockItemRow[]
}

type ProductDetailRow = ProductRow & {
  product_categories: CategoryNameRow | null
  product_images: ImageRow[]
  product_variants: VariantWithStockRow[]
}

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

function toVariant(row: VariantWithStockRow): Variant {
  const stock = row.stock_items ?? []
  const stockQuantity = stock.reduce((sum, item) => sum + item.quantity, 0)
  const reservedQuantity = stock.reduce(
    (sum, item) => sum + item.reserved_quantity,
    0,
  )

  return {
    id: row.id,
    productId: row.product_id,
    sku: row.sku,
    barcode: row.barcode,
    color: row.color,
    size: row.size,
    model: row.model,
    purchaseCost: row.purchase_cost,
    additionalCost: row.additional_cost,
    salePrice: row.sale_price,
    minPrice: row.min_price,
    minStock: row.min_stock,
    maxStock: row.max_stock,
    weightKg: row.weight_kg,
    isActive: row.is_active,
    stockQuantity,
    reservedQuantity,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function toProductDetailData(row: ProductDetailRow): ProductDetailData {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    brand: row.brand,
    unit: row.unit,
    categoryId: row.category_id,
    categoryName: row.product_categories?.name ?? null,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    variants: (row.product_variants ?? []).map(toVariant),
    images: (row.product_images ?? []).map(toProductImage),
  }
}

export class ProductsRepository {
  async list(
    params: ListProductsParams,
  ): Promise<{
    data: ProductListItem[]
    total: number
    error: PostgrestError | null
  }> {
    const from = (params.page - 1) * params.pageSize
    const to = from + params.pageSize - 1

    let query = supabase
      .from("products")
      .select(
        "*, product_categories(id,name), product_images(url,is_primary,variant_id,sort_order), product_variants(id,sku,barcode,sale_price,min_stock,max_stock,is_active,stock_items(quantity,reserved_quantity))",
        { count: "exact" },
      )

    if (params.categoryId) {
      query = query.eq("category_id", params.categoryId)
    }

    if (params.status === "active") {
      query = query.eq("is_active", true)
    } else if (params.status === "inactive") {
      query = query.eq("is_active", false)
    }

    const searchTerm = params.search.trim()
    if (searchTerm) {
      const { data: variantRows } = await supabase
        .from("product_variants")
        .select("product_id")
        .or(`sku.ilike.%${searchTerm}%,barcode.ilike.%${searchTerm}%`)

      const matchingIds = Array.from(
        new Set((variantRows ?? []).map((variant) => variant.product_id)),
      )

      let orCondition = `name.ilike.%${searchTerm}%,code.ilike.%${searchTerm}%`

      if (matchingIds.length > 0) {
        orCondition += `,id.in.(${matchingIds.join(",")})`
      }

      query = query.or(orCondition)
    }

    const { data, error, count } = await query
      .order("name", { ascending: true })
      .range(from, to)

    const rows = (data ?? []) as unknown as ProductListRow[]

    return {
      data: rows.map(toProductListItem),
      total: count ?? 0,
      error,
    }
  }

  async findById(
    id: string,
  ): Promise<{ data: ProductDetailData | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("products")
      .select(
        "*, product_categories(id,name), product_images(*), product_variants(*, stock_items(quantity,reserved_quantity))",
      )
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return {
      data: toProductDetailData(data as unknown as ProductDetailRow),
      error: null,
    }
  }

  async codeExists(
    code: string,
    ignoreId?: string,
  ): Promise<{ data: boolean; error: PostgrestError | null }> {
    let query = supabase
      .from("products")
      .select("id")
      .ilike("code", code.trim())

    if (ignoreId) {
      query = query.neq("id", ignoreId)
    }

    const { data, error } = await query

    return { data: (data ?? []).length > 0, error }
  }

  async skuExists(
    sku: string,
    ignoreVariantId?: string,
  ): Promise<{ data: boolean; error: PostgrestError | null }> {
    let query = supabase
      .from("product_variants")
      .select("id")
      .ilike("sku", sku.trim())

    if (ignoreVariantId) {
      query = query.neq("id", ignoreVariantId)
    }

    const { data, error } = await query

    return { data: (data ?? []).length > 0, error }
  }

  async barcodeExists(
    barcode: string,
    ignoreVariantId?: string,
  ): Promise<{ data: boolean; error: PostgrestError | null }> {
    let query = supabase
      .from("product_variants")
      .select("id")
      .ilike("barcode", barcode.trim())

    if (ignoreVariantId) {
      query = query.neq("id", ignoreVariantId)
    }

    const { data, error } = await query

    return { data: (data ?? []).length > 0, error }
  }

  async create(
    product: TablesInsert<"products">,
    variants: Omit<TablesInsert<"product_variants">, "product_id">[],
  ): Promise<{
    data: { id: string; product_variants: VariantRow[] } | null
    error: PostgrestError | null
  }> {
    const { data: created, error: createError } = await supabase
      .from("products")
      .insert(product)
      .select("id")
      .single()

    if (createError || !created) {
      return { data: null, error: createError }
    }

    const { data: createdVariants, error: variantsError } = await supabase
      .from("product_variants")
      .insert(
        variants.map((variant) => ({ ...variant, product_id: created.id })),
      )
      .select("*")

    if (variantsError) {
      await supabase.from("products").delete().eq("id", created.id)
      return { data: null, error: variantsError }
    }

    return {
      data: {
        id: created.id,
        product_variants: (createdVariants ?? []) as VariantRow[],
      },
      error: null,
    }
  }

  async update(
    id: string,
    patch: TablesUpdate<"products">,
  ): Promise<{ data: ProductRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("products")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle()

    return { data, error }
  }

  async setActive(
    id: string,
    isActive: boolean,
  ): Promise<{ data: ProductRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("products")
      .update({ is_active: isActive })
      .eq("id", id)
      .select("*")
      .maybeSingle()

    return { data, error }
  }

  async deleteProduct(id: string): Promise<{ error: PostgrestError | null }> {
    const { error } = await supabase.from("products").delete().eq("id", id)

    return { error }
  }

  async createVariant(
    variant: TablesInsert<"product_variants">,
  ): Promise<{ data: VariantRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("product_variants")
      .insert(variant)
      .select("*")
      .single()

    return { data, error }
  }

  async updateVariant(
    id: string,
    patch: TablesUpdate<"product_variants">,
  ): Promise<{ data: VariantRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("product_variants")
      .update(patch)
      .eq("id", id)
      .select("*")
      .maybeSingle()

    return { data, error }
  }

  async setVariantActive(
    id: string,
    isActive: boolean,
  ): Promise<{ data: VariantRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("product_variants")
      .update({ is_active: isActive })
      .eq("id", id)
      .select("*")
      .maybeSingle()

    return { data, error }
  }

  async findVariantById(
    id: string,
  ): Promise<{ data: VariantRow | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("product_variants")
      .select("*")
      .eq("id", id)
      .maybeSingle()

    return { data, error }
  }

  async recordPriceHistory(
    entry: TablesInsert<"product_price_history">,
  ): Promise<{ data: null; error: PostgrestError | null }> {
    const { error } = await supabase.from("product_price_history").insert(entry)

    return { data: null, error }
  }
}

function toProductListItem(row: ProductListRow): ProductListItem {
  const variants = row.product_variants ?? []
  const images = row.product_images ?? []

  const salePrices = variants.map((variant) => variant.sale_price)
  const minPrice = salePrices.length > 0 ? Math.min(...salePrices) : null
  const maxPrice = salePrices.length > 0 ? Math.max(...salePrices) : null

  const totalStock = variants.reduce(
    (sum, variant) =>
      sum +
      (variant.stock_items ?? []).reduce(
        (itemSum, item) => itemSum + item.quantity,
        0,
      ),
    0,
  )

  const belowMinimum = variants.some((variant) => {
    const quantity = (variant.stock_items ?? []).reduce(
      (itemSum, item) => itemSum + item.quantity,
      0,
    )
    return variant.min_stock > 0 && quantity < variant.min_stock
  })

  const sortedImages = [...images].sort((a, b) => a.sort_order - b.sort_order)
  const primaryImage =
    sortedImages.find((image) => image.is_primary) ?? sortedImages[0]

  return {
    id: row.id,
    code: row.code,
    name: row.name,
    brand: row.brand,
    unit: row.unit,
    categoryId: row.category_id,
    categoryName: row.product_categories?.name ?? null,
    isActive: row.is_active,
    primaryImageUrl: primaryImage?.url ?? null,
    variantsCount: variants.length,
    minPrice,
    maxPrice,
    totalStock,
    belowMinimum,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}
