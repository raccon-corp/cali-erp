import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PayablesRepository } from "@/modules/finance/repositories/payables-repository"
import {
  payableFiltersSchema,
  type PayableFilters,
  type PayableListResult,
} from "@/modules/finance/schemas/payable"

export class ListPayablesUseCase {
  private readonly repository: PayablesRepository

  constructor(repository: PayablesRepository = new PayablesRepository()) {
    this.repository = repository
  }

  async execute(filters: PayableFilters): Promise<Result<PayableListResult>> {
    const parsed = payableFiltersSchema.safeParse(filters)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Filtros inválidos.")
    }

    const {
      search,
      status,
      supplierId,
      categoryId,
      dueStart,
      dueEnd,
      page,
      pageSize,
    } = parsed.data

    const { data, total, error } = await this.repository.list({
      search,
      status,
      supplierId,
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
