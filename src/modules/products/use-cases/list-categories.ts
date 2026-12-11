import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductCategoriesRepository } from "@/modules/products/repositories/product-categories-repository"
import type { Category } from "@/modules/products/schemas/category"

export class ListCategoriesUseCase {
  private readonly repository: ProductCategoriesRepository

  constructor(repository: ProductCategoriesRepository = new ProductCategoriesRepository()) {
    this.repository = repository
  }

  async execute(): Promise<Result<Category[]>> {
    const { data, error } = await this.repository.listWithCount()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(data)
  }
}
