import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { SuppliersRepository } from "@/modules/products/repositories/suppliers-repository"
import type { Supplier } from "@/modules/products/schemas/product-supplier"

export class ListSuppliersUseCase {
  private readonly repository: SuppliersRepository

  constructor(repository: SuppliersRepository = new SuppliersRepository()) {
    this.repository = repository
  }

  async execute(): Promise<Result<Supplier[]>> {
    const { data, error } = await this.repository.listActive()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(data)
  }
}
