import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductSuppliersRepository } from "@/modules/products/repositories/product-suppliers-repository"

export class SetPreferredProductSupplierUseCase {
  private readonly repository: ProductSuppliersRepository

  constructor(
    repository: ProductSuppliersRepository = new ProductSuppliersRepository(),
  ) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<void>> {
    const { data, error } = await this.repository.setPreferred(id)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Vínculo não encontrado.")
    }

    return Ok(undefined)
  }
}
