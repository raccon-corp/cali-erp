import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ReceivablesRepository } from "@/modules/finance/repositories/receivables-repository"
import {
  cardReceivableFiltersSchema,
  type CardReceivableFilters,
  type CardReceivableListResult,
} from "@/modules/finance/schemas/receivable"

export class ListCardReceivablesUseCase {
  private readonly repository: ReceivablesRepository

  constructor(repository: ReceivablesRepository = new ReceivablesRepository()) {
    this.repository = repository
  }

  async execute(
    filters: CardReceivableFilters,
  ): Promise<Result<CardReceivableListResult>> {
    const parsed = cardReceivableFiltersSchema.safeParse(filters)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Filtros inválidos.")
    }

    const { page, pageSize } = parsed.data

    const { data, total, error } = await this.repository.listCard({
      page,
      pageSize,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total, page, pageSize })
  }
}
