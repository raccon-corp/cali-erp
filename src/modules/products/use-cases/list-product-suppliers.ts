import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductSuppliersRepository } from "@/modules/products/repositories/product-suppliers-repository"
import type { ProductSupplierLink } from "@/modules/products/schemas/product-supplier"

export class ListProductSuppliersUseCase {
  private readonly repository: ProductSuppliersRepository

  constructor(
    repository: ProductSuppliersRepository = new ProductSuppliersRepository(),
  ) {
    this.repository = repository
  }

  async execute(productId: string): Promise<Result<ProductSupplierLink[]>> {
    if (!productId) {
      return Err("Informe o produto.")
    }

    const { data, error } = await this.repository.listByProduct(productId)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(data)
  }
}
