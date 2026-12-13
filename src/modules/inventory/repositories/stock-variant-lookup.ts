import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"

/**
 * Resolve os IDs das variações que correspondem a um termo de busca.
 *
 * O PostgREST desta versão não aceita colunas de relação embutida dentro de
 * `.or()` (ex.: `products.name.ilike`), então a busca é feita em duas etapas:
 * primeiro por SKU/código de barras (na própria variação) e depois por
 * nome/código do produto.
 */
export async function findVariantIdsBySearch(
  term: string,
): Promise<{ ids: string[]; error: PostgrestError | null }> {
  const trimmed = term.trim()

  if (!trimmed) {
    return { ids: [], error: null }
  }

  const [variantResult, productResult] = await Promise.all([
    supabase
      .from("product_variants")
      .select("id")
      .or(`sku.ilike.%${trimmed}%,barcode.ilike.%${trimmed}%`),
    supabase
      .from("products")
      .select("id")
      .or(`name.ilike.%${trimmed}%,code.ilike.%${trimmed}%`),
  ])

  if (variantResult.error) {
    return { ids: [], error: variantResult.error }
  }

  if (productResult.error) {
    return { ids: [], error: productResult.error }
  }

  const productIds = (productResult.data ?? []).map((product) => product.id)

  let productVariantIds: string[] = []

  if (productIds.length > 0) {
    const { data, error } = await supabase
      .from("product_variants")
      .select("id")
      .in("product_id", productIds)

    if (error) {
      return { ids: [], error }
    }

    productVariantIds = (data ?? []).map((variant) => variant.id)
  }

  const ids = Array.from(
    new Set([
      ...(variantResult.data ?? []).map((variant) => variant.id),
      ...productVariantIds,
    ]),
  )

  return { ids, error: null }
}
