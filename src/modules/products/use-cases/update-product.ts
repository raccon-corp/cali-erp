import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { StockItemsRepository } from "@/modules/inventory/repositories/stock-items-repository"
import { ProductsRepository } from "@/modules/products/repositories/products-repository"
import {
  buildPriceHistoryEntry,
  hasCost,
  toVariantInsert,
  toVariantPatch,
} from "@/modules/products/use-cases/variant-mappers"
import {
  updateProductInputSchema,
  type UpdateProductInput,
} from "@/modules/products/schemas/product"

export class UpdateProductUseCase {
  private readonly repository: ProductsRepository
  private readonly stockItemsRepository: StockItemsRepository

  constructor(
    repository: ProductsRepository = new ProductsRepository(),
    stockItemsRepository: StockItemsRepository = new StockItemsRepository(),
  ) {
    this.repository = repository
    this.stockItemsRepository = stockItemsRepository
  }

  async execute(input: UpdateProductInput): Promise<Result<{ id: string }>> {
    const parsed = updateProductInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados do produto inválidos.")
    }

    const product = parsed.data

    const codeExists = await this.repository.codeExists(product.code, product.id)

    if (codeExists.error) {
      return Err(getSupabaseErrorMessage(codeExists.error))
    }

    if (codeExists.data) {
      return Err("Já existe um produto com este código.")
    }

    const { data: updatedProduct, error: updateError } =
      await this.repository.update(product.id, {
        category_id: product.categoryId ?? null,
        code: product.code,
        name: product.name,
        description: product.description ?? null,
        brand: product.brand ?? null,
        unit: product.unit,
        is_active: product.isActive ?? true,
      })

    if (updateError) {
      return Err(getSupabaseErrorMessage(updateError))
    }

    if (!updatedProduct) {
      return Err("Produto não encontrado.")
    }

    const actor = await getCurrentActor()

    const variantIds: string[] = []

    for (const variant of product.variants) {
      if (variant.id) {
        variantIds.push(variant.id)

        const existing = await this.repository.findVariantById(variant.id)

        if (existing.error) {
          return Err(getSupabaseErrorMessage(existing.error))
        }

        if (existing.data) {
          if (variant.isActive === false) {
            const { error } = await this.repository.setVariantActive(
              variant.id,
              false,
            )

            if (error) {
              return Err(getSupabaseErrorMessage(error))
            }
          } else {
            const old = existing.data
            const costChanged =
              old.purchase_cost !== variant.purchaseCost ||
              old.additional_cost !== variant.additionalCost

            const { error } = await this.repository.updateVariant(
              variant.id,
              toVariantPatch(variant),
            )

            if (error) {
              return Err(getSupabaseErrorMessage(error))
            }

            if (costChanged) {
              await this.repository.recordPriceHistory(
                buildPriceHistoryEntry(
                  variant.id,
                  {
                    purchaseCost: variant.purchaseCost,
                    additionalCost: variant.additionalCost,
                    salePrice: old.sale_price,
                    minPrice: old.min_price,
                    taxRate: old.tax_rate,
                    marginPercent: old.desired_margin_percent,
                    markupPercent: old.markup_percent,
                    suggestedPrice: old.suggested_price,
                    pricingMode: old.pricing_mode,
                  },
                  actor?.id ?? null,
                ),
              )
            }
          }
        } else {
          const { data: created, error } = await this.repository.createVariant({
            product_id: product.id,
            ...toVariantInsert(variant),
          })

          if (error) {
            return Err(getSupabaseErrorMessage(error))
          }

          if (created) {
            variantIds.push(created.id)
          }
        }
      } else {
        const { data: created, error } = await this.repository.createVariant({
          product_id: product.id,
          ...toVariantInsert(variant),
        })

        if (error) {
          return Err(getSupabaseErrorMessage(error))
        }

        if (created) {
          variantIds.push(created.id)
        }

        if (created && hasCost(variant)) {
          await this.repository.recordPriceHistory(
            buildPriceHistoryEntry(
              created.id,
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
      }
    }

    // Garante saldos zerados para variações novas/atualizadas.
    await this.stockItemsRepository.ensureForVariants(variantIds)

    return Ok({ id: product.id })
  }
}
