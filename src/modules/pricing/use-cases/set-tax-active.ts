import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { TaxesRepository } from "@/modules/pricing/repositories/taxes-repository"
import type { Tax } from "@/modules/pricing/schemas/tax"

export class SetTaxActiveUseCase {
  private readonly repository: TaxesRepository

  constructor(repository: TaxesRepository = new TaxesRepository()) {
    this.repository = repository
  }

  async execute(id: string, isActive: boolean): Promise<Result<Tax>> {
    const { data, error } = await this.repository.setActive(id, isActive)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Imposto não encontrado.")
    }

    return Ok(data)
  }
}
