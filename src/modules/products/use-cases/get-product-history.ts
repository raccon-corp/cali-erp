import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { formatCurrency, formatQuantity } from "@/lib/format"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductHistoryRepository } from "@/modules/products/repositories/product-history-repository"
import { ProductsRepository } from "@/modules/products/repositories/products-repository"
import type { ProductHistoryEntry } from "@/modules/products/schemas/product-history"

export class GetProductHistoryUseCase {
  private readonly historyRepository: ProductHistoryRepository
  private readonly productsRepository: ProductsRepository

  constructor(
    historyRepository: ProductHistoryRepository = new ProductHistoryRepository(),
    productsRepository: ProductsRepository = new ProductsRepository(),
  ) {
    this.historyRepository = historyRepository
    this.productsRepository = productsRepository
  }

  async execute(productId: string): Promise<Result<ProductHistoryEntry[]>> {
    if (!productId) {
      return Err("Informe o produto.")
    }

    const [priceHistory, stockMovements, product] = await Promise.all([
      this.historyRepository.listPriceHistory(productId),
      this.historyRepository.listStockMovements(productId),
      this.productsRepository.findById(productId),
    ])

    if (priceHistory.error) {
      return Err(getSupabaseErrorMessage(priceHistory.error))
    }

    if (stockMovements.error) {
      return Err(getSupabaseErrorMessage(stockMovements.error))
    }

    if (product.error) {
      return Err(getSupabaseErrorMessage(product.error))
    }

    if (!product.data) {
      return Err("Produto não encontrado.")
    }

    const entries: ProductHistoryEntry[] = []

    entries.push({
      id: `created-${product.data.id}`,
      type: "created",
      title: "Produto criado",
      description: null,
      createdAt: product.data.createdAt,
    })

    if (
      product.data.updatedAt &&
      product.data.updatedAt !== product.data.createdAt
    ) {
      entries.push({
        id: `updated-${product.data.id}`,
        type: "updated",
        title: "Produto atualizado",
        description: null,
        createdAt: product.data.updatedAt,
      })
    }

    for (const row of priceHistory.data) {
      const sku = row.product_variants?.sku ?? ""

      entries.push({
        id: `price-${row.id}`,
        type: "price_change",
        title: "Alteração de preço",
        description: `Variação ${sku}: venda ${formatCurrency(row.sale_price)}, custo ${formatCurrency(row.purchase_cost)}`,
        createdAt: row.effective_at,
      })
    }

    for (const row of stockMovements.data) {
      const sku = row.product_variants?.sku ?? ""

      entries.push({
        id: `stock-${row.id}`,
        type: "stock_movement",
        title: "Movimentação de estoque",
        description: `Variação ${sku}: ${row.type} de ${formatQuantity(row.quantity)} unidades`,
        createdAt: row.movement_date,
      })
    }

    entries.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )

    return Ok(entries)
  }
}
