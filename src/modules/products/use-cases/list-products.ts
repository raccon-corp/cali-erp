import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductsRepository } from "@/modules/products/repositories/products-repository"
import { productFiltersSchema, type ProductFilters } from "@/modules/products/schemas/product-filters"
import type { ProductListResult } from "@/modules/products/schemas/product"

export class ListProductsUseCase {
  private readonly repository: ProductsRepository

  constructor(repository: ProductsRepository = new ProductsRepository()) {
    this.repository = repository
  }

  async execute(filters: ProductFilters): Promise<Result<ProductListResult>> {
    const parsed = productFiltersSchema.safeParse(filters)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Filtros inválidos.")
    }

    const { search, categoryId, status, page, pageSize } = parsed.data

    const { data, total, error } = await this.repository.list({
      search,
      categoryId,
      status,
      page,
      pageSize,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total, page, pageSize })
  }
}
