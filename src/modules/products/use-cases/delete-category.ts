import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductCategoriesRepository } from "@/modules/products/repositories/product-categories-repository"

export class DeleteCategoryUseCase {
  private readonly repository: ProductCategoriesRepository

  constructor(
    repository: ProductCategoriesRepository = new ProductCategoriesRepository(),
  ) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<void>> {
    const products = await this.repository.countProducts(id)

    if (products.error) {
      return Err(getSupabaseErrorMessage(products.error))
    }

    if (products.data > 0) {
      return Err("Não é possível excluir uma categoria com produtos vinculados.")
    }

    const children = await this.repository.countChildren(id)

    if (children.error) {
      return Err(getSupabaseErrorMessage(children.error))
    }

    if (children.data > 0) {
      return Err("Não é possível excluir uma categoria com subcategorias.")
    }

    const { error } = await this.repository.delete(id)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(undefined)
  }
}
