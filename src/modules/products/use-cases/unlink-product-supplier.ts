import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductSuppliersRepository } from "@/modules/products/repositories/product-suppliers-repository"

export class UnlinkProductSupplierUseCase {
  private readonly repository: ProductSuppliersRepository

  constructor(
    repository: ProductSuppliersRepository = new ProductSuppliersRepository(),
  ) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<void>> {
    const { error } = await this.repository.unlink(id)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(undefined)
  }
}
