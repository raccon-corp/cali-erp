import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ReceivablesRepository } from "@/modules/finance/repositories/receivables-repository"
import type { ReceivableDetail } from "@/modules/finance/schemas/receivable"

export class GetReceivableUseCase {
  private readonly repository: ReceivablesRepository

  constructor(repository: ReceivablesRepository = new ReceivablesRepository()) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<ReceivableDetail>> {
    const { data, error } = await this.repository.findById(id)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Conta a receber não encontrada.")
    }

    return Ok(data)
  }
}
