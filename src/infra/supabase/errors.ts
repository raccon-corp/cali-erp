type SupabaseErrorLike = {
  code?: string
  message?: string
} | null

const UNIQUE_CONSTRAINT_MESSAGES: Array<[string, string]> = [
  ["products_code_key", "Já existe um produto com este código."],
  ["product_variants_sku_key", "Já existe uma variação com este SKU."],
  [
    "product_variants_barcode_key",
    "Já existe uma variação com este código de barras.",
  ],
  [
    "product_suppliers_variant_id_supplier_id_key",
    "Este fornecedor já está vinculado a esta variação.",
  ],
  [
    "product_categories_name_per_parent",
    "Já existe uma categoria com este nome neste nível.",
  ],
  [
    "payment_methods_name_key",
    "Já existe uma forma de pagamento com este nome.",
  ],
]

export function getSupabaseErrorMessage(
  error: SupabaseErrorLike,
  fallback = "Não foi possível concluir a operação. Tente novamente.",
): string {
  if (!error) {
    return fallback
  }

  if (error.code === "23505") {
    const message = error.message ?? ""

    for (const [constraint, friendlyMessage] of UNIQUE_CONSTRAINT_MESSAGES) {
      if (message.includes(constraint)) {
        return friendlyMessage
      }
    }
  }

  return fallback
}
