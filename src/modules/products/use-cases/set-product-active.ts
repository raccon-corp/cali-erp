import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductsRepository } from "@/modules/products/repositories/products-repository"

export class SetProductActiveUseCase {
  private readonly repository: ProductsRepository

  constructor(repository: ProductsRepository = new ProductsRepository()) {
    this.repository = repository
  }

  async execute(id: string, isActive: boolean): Promise<Result<void>> {
    const { data, error } = await this.repository.setActive(id, isActive)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Produto não encontrado.")
    }

    return Ok(undefined)
  }
}
