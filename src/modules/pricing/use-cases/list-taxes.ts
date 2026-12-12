import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { TaxesRepository } from "@/modules/pricing/repositories/taxes-repository"
import type { Tax } from "@/modules/pricing/schemas/tax"

export class ListTaxesUseCase {
  private readonly repository: TaxesRepository

  constructor(repository: TaxesRepository = new TaxesRepository()) {
    this.repository = repository
  }

  async execute(): Promise<Result<Tax[]>> {
    const { data, error } = await this.repository.list()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(data)
  }
}
