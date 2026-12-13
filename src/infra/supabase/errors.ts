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
  ["stock_locations_name_unique", "Já existe um local com este nome."],
  ["stock_transfers_code_key", "Já existe uma transferência com este código."],
  [
    "stock_items_variant_id_location_id_key",
    "Já existe um saldo para este produto neste local.",
  ],
]

const CHECK_CONSTRAINT_MESSAGES: Array<[string, string]> = [
  ["stock_items_quantity_nonnegative", "O saldo do estoque não pode ser negativo."],
  [
    "stock_items_reserved_within_quantity",
    "A quantidade reservada não pode ser maior que o saldo.",
  ],
  ["stock_movements_direction_check", "Direção de movimento inválida."],
  ["stock_movements_quantity_check", "A quantidade deve ser maior que zero."],
  ["stock_movements_unit_cost_check", "O custo unitário não pode ser negativo."],
  ["stock_movements_total_cost_check", "O valor total não pode ser negativo."],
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

  if (error.code === "23514") {
    const message = error.message ?? ""

    for (const [constraint, friendlyMessage] of CHECK_CONSTRAINT_MESSAGES) {
      if (message.includes(constraint)) {
        return friendlyMessage
      }
    }
  }

  if (error.code === "42703" || error.code === "PGRST204") {
    return "O banco de dados está desatualizado. Aplique as migrations pendentes e tente novamente."
  }

  return fallback
}
