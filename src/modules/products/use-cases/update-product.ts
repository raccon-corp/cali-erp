import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductsRepository } from "@/modules/products/repositories/products-repository"
import {
  buildPriceHistoryEntry,
  hasCostOrPrice,
  toVariantInsert,
  toVariantPatch,
} from "@/modules/products/use-cases/variant-mappers"
import {
  updateProductInputSchema,
  type UpdateProductInput,
} from "@/modules/products/schemas/product"

export class UpdateProductUseCase {
  private readonly repository: ProductsRepository

  constructor(repository: ProductsRepository = new ProductsRepository()) {
    this.repository = repository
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

    for (const variant of product.variants) {
      if (variant.id) {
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
            const priceChanged =
              old.purchase_cost !== variant.purchaseCost ||
              old.additional_cost !== variant.additionalCost ||
              old.sale_price !== variant.salePrice ||
              old.min_price !== variant.minPrice

            const { error } = await this.repository.updateVariant(
              variant.id,
              toVariantPatch(variant),
            )

            if (error) {
              return Err(getSupabaseErrorMessage(error))
            }

            if (priceChanged) {
              await this.repository.recordPriceHistory(
                buildPriceHistoryEntry(variant.id, variant, actor?.id ?? null),
              )
            }
          }
        } else {
          const { error } = await this.repository.createVariant({
            product_id: product.id,
            ...toVariantInsert(variant),
          })

          if (error) {
            return Err(getSupabaseErrorMessage(error))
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

        if (created && hasCostOrPrice(variant)) {
          await this.repository.recordPriceHistory(
            buildPriceHistoryEntry(created.id, variant, actor?.id ?? null),
          )
        }
      }
    }

    return Ok({ id: product.id })
  }
}
