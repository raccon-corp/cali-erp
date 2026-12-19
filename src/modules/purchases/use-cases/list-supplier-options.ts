import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { SuppliersRepository } from "@/modules/purchases/repositories/suppliers-repository"
import type { Supplier } from "@/modules/purchases/schemas/supplier"

export class ListSupplierOptionsUseCase {
  private readonly repository: SuppliersRepository

  constructor(repository: SuppliersRepository = new SuppliersRepository()) {
    this.repository = repository
  }

  async execute(): Promise<Result<Supplier[]>> {
    const { data, error } = await this.repository.listAll()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(data)
  }
}
