import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { FinancialCategoriesRepository } from "@/modules/finance/repositories/financial-categories-repository"
import type { FinancialCategoryListResult } from "@/modules/finance/schemas/financial-category"

export class ListFinancialCategoriesUseCase {
  private readonly repository: FinancialCategoriesRepository

  constructor(repository: FinancialCategoriesRepository = new FinancialCategoriesRepository()) {
    this.repository = repository
  }

  async execute(includeInactive = false): Promise<Result<FinancialCategoryListResult>> {
    const { data, error } = await this.repository.list(includeInactive)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data })
  }
}
