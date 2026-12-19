import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { FinancialAccountsRepository } from "@/modules/finance/repositories/financial-accounts-repository"
import type { FinancialAccountListResult } from "@/modules/finance/schemas/financial-account"

export class ListFinancialAccountsUseCase {
  private readonly repository: FinancialAccountsRepository

  constructor(repository: FinancialAccountsRepository = new FinancialAccountsRepository()) {
    this.repository = repository
  }

  async execute(includeInactive = false): Promise<Result<FinancialAccountListResult>> {
    const { data, error } = await this.repository.list(includeInactive)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data })
  }
}
