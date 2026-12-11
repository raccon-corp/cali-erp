import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductsRepository } from "@/modules/products/repositories/products-repository"
import { ProductSuppliersRepository } from "@/modules/products/repositories/product-suppliers-repository"
import type { ProductDetail } from "@/modules/products/schemas/product"

export class GetProductUseCase {
  private readonly repository: ProductsRepository
  private readonly suppliersRepository: ProductSuppliersRepository

  constructor(
    repository: ProductsRepository = new ProductsRepository(),
    suppliersRepository: ProductSuppliersRepository = new ProductSuppliersRepository(),
  ) {
    this.repository = repository
    this.suppliersRepository = suppliersRepository
  }

  async execute(id: string): Promise<Result<ProductDetail>> {
    const { data, error } = await this.repository.findById(id)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Produto não encontrado.")
    }

    const suppliers = await this.suppliersRepository.listByProduct(id)

    if (suppliers.error) {
      return Err(getSupabaseErrorMessage(suppliers.error))
    }

    return Ok({ ...data, suppliers: suppliers.data })
  }
}
