import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ReceivablesRepository } from "@/modules/finance/repositories/receivables-repository"
import {
  receivableFiltersSchema,
  type ReceivableFilters,
  type ReceivableListResult,
} from "@/modules/finance/schemas/receivable"

export class ListReceivablesUseCase {
  private readonly repository: ReceivablesRepository

  constructor(repository: ReceivablesRepository = new ReceivablesRepository()) {
    this.repository = repository
  }

  async execute(filters: ReceivableFilters): Promise<Result<ReceivableListResult>> {
    const parsed = receivableFiltersSchema.safeParse(filters)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Filtros inválidos.")
    }

    const {
      search,
      status,
      customerId,
      categoryId,
      dueStart,
      dueEnd,
      page,
      pageSize,
    } = parsed.data

    const { data, total, error } = await this.repository.list({
      search,
      status,
      customerId,
      categoryId,
      dueStart,
      dueEnd,
      page,
      pageSize,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total, page, pageSize })
  }
}
