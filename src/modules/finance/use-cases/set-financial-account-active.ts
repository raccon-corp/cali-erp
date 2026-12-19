import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { FinancialAccountsRepository } from "@/modules/finance/repositories/financial-accounts-repository"

export class SetFinancialAccountActiveUseCase {
  private readonly repository: FinancialAccountsRepository

  constructor(repository: FinancialAccountsRepository = new FinancialAccountsRepository()) {
    this.repository = repository
  }

  async execute(id: string, isActive: boolean): Promise<Result<void>> {
    const { data, error } = await this.repository.setActive(id, isActive)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Conta não encontrada.")
    }

    return Ok(undefined)
  }
}
