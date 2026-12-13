import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { StockItemsRepository } from "@/modules/inventory/repositories/stock-items-repository"
import { ProductsRepository } from "@/modules/products/repositories/products-repository"
import {
  buildPriceHistoryEntry,
  hasCost,
  toVariantInsert,
} from "@/modules/products/use-cases/variant-mappers"
import {
  createProductInputSchema,
  type CreateProductInput,
} from "@/modules/products/schemas/product"

export class CreateProductUseCase {
  private readonly repository: ProductsRepository
  private readonly stockItemsRepository: StockItemsRepository

  constructor(
    repository: ProductsRepository = new ProductsRepository(),
    stockItemsRepository: StockItemsRepository = new StockItemsRepository(),
  ) {
    this.repository = repository
    this.stockItemsRepository = stockItemsRepository
  }

  async execute(input: CreateProductInput): Promise<Result<{ id: string }>> {
    const parsed = createProductInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados do produto inválidos.")
    }

    const product = parsed.data

    const codeExists = await this.repository.codeExists(product.code)

    if (codeExists.error) {
      return Err(getSupabaseErrorMessage(codeExists.error))
    }

    if (codeExists.data) {
      return Err("Já existe um produto com este código.")
    }

    for (const variant of product.variants) {
      const skuExists = await this.repository.skuExists(variant.sku)

      if (skuExists.error) {
        return Err(getSupabaseErrorMessage(skuExists.error))
      }

      if (skuExists.data) {
        return Err("Já existe uma variação com este SKU.")
      }

      if (variant.barcode) {
        const barcodeExists = await this.repository.barcodeExists(
          variant.barcode,
        )

        if (barcodeExists.error) {
          return Err(getSupabaseErrorMessage(barcodeExists.error))
        }

        if (barcodeExists.data) {
          return Err("Já existe uma variação com este código de barras.")
        }
      }
    }

    const actor = await getCurrentActor()

    const { data, error } = await this.repository.create(
      {
        category_id: product.categoryId ?? null,
        code: product.code,
        name: product.name,
        description: product.description ?? null,
        brand: product.brand ?? null,
        unit: product.unit,
        is_active: product.isActive ?? true,
        created_by: actor?.id ?? null,
      },
      product.variants.map(toVariantInsert),
    )

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Não foi possível criar o produto.")
    }

    const variantIdBySku = new Map(
      data.product_variants.map((variant) => [variant.sku, variant.id]),
    )

    const variantIds = data.product_variants.map((variant) => variant.id)
    const ensureError = await this.stockItemsRepository.ensureForVariants(
      variantIds,
    )

    if (ensureError.error) {
      await this.stockItemsRepository.deleteByVariants(variantIds)
      await this.repository.deleteProduct(data.id)
      return Err(getSupabaseErrorMessage(ensureError.error))
    }

    for (const variant of product.variants) {
      if (!hasCost(variant)) {
        continue
      }

      const variantId = variantIdBySku.get(variant.sku)

      if (!variantId) {
        continue
      }

      await this.repository.recordPriceHistory(
        buildPriceHistoryEntry(
          variantId,
          {
            purchaseCost: variant.purchaseCost,
            additionalCost: variant.additionalCost,
            salePrice: 0,
            minPrice: 0,
            taxRate: 0,
            marginPercent: 0,
            markupPercent: 0,
            suggestedPrice: 0,
            pricingMode: "margin",
          },
          actor?.id ?? null,
        ),
      )
    }

    return Ok({ id: data.id })
  }
}
