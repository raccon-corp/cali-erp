import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { SuppliersRepository } from "@/modules/purchases/repositories/suppliers-repository"
import type { Supplier } from "@/modules/purchases/schemas/supplier"

export class SetSupplierActiveUseCase {
  private readonly repository: SuppliersRepository

  constructor(repository: SuppliersRepository = new SuppliersRepository()) {
    this.repository = repository
  }

  async execute(id: string, isActive: boolean): Promise<Result<Supplier>> {
    const { data, error } = await this.repository.setActive(id, isActive)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Fornecedor não encontrado.")
    }

    return Ok(data)
  }
}
