import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { FinancialTransactionsRepository } from "@/modules/finance/repositories/financial-transactions-repository"
import type { FinancialOrigin } from "@/modules/finance/lib/financial-labels"
import {
  financialTransactionFiltersSchema,
  type FinancialTransactionFilters,
  type FinancialTransactionListResult,
} from "@/modules/finance/schemas/financial-transaction"

export class ListFinancialTransactionsUseCase {
  private readonly repository: FinancialTransactionsRepository

  constructor(
    repository: FinancialTransactionsRepository = new FinancialTransactionsRepository(),
  ) {
    this.repository = repository
  }

  async execute(
    filters: FinancialTransactionFilters,
  ): Promise<Result<FinancialTransactionListResult>> {
    const parsed = financialTransactionFiltersSchema.safeParse(filters)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Filtros inválidos.")
    }

    const { accountId, categoryId, origin, startDate, endDate, page, pageSize } =
      parsed.data

    const { data, total, error } = await this.repository.list({
      accountId,
      categoryId,
      origin: origin as FinancialOrigin | null,
      startDate,
      endDate,
      page,
      pageSize,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total, page, pageSize })
  }
}
