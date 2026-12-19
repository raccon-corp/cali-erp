import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PayablesRepository } from "@/modules/finance/repositories/payables-repository"
import type { PayableDetail } from "@/modules/finance/schemas/payable"

export class GetPayableUseCase {
  private readonly repository: PayablesRepository

  constructor(repository: PayablesRepository = new PayablesRepository()) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<PayableDetail>> {
    const { data, error } = await this.repository.findById(id)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Conta a pagar não encontrada.")
    }

    return Ok(data)
  }
}
