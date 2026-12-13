import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { StockMovementsRepository } from "@/modules/inventory/repositories/stock-movements-repository"
import {
  stockMovementFiltersSchema,
  type StockMovementFilters,
} from "@/modules/inventory/schemas/stock-filters"
import type { StockMovementListResult } from "@/modules/inventory/schemas/stock-movement"

function toIsoRangeStart(date: string): string {
  return new Date(`${date}T00:00:00`).toISOString()
}

function toIsoRangeEnd(date: string): string {
  return new Date(`${date}T23:59:59.999`).toISOString()
}

export class ListStockMovementsUseCase {
  private readonly repository: StockMovementsRepository

  constructor(
    repository: StockMovementsRepository = new StockMovementsRepository(),
  ) {
    this.repository = repository
  }

  async execute(
    filters: StockMovementFilters,
  ): Promise<Result<StockMovementListResult>> {
    const parsed = stockMovementFiltersSchema.safeParse(filters)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Filtros inválidos.")
    }

    const { search, locationId, type, origin, dateFrom, dateTo, variantId, page, pageSize } =
      parsed.data

    const { data, total, error } = await this.repository.list({
      search,
      locationId,
      type,
      origin,
      dateFrom: dateFrom ? toIsoRangeStart(dateFrom) : null,
      dateTo: dateTo ? toIsoRangeEnd(dateTo) : null,
      variantId,
      page,
      pageSize,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total, page, pageSize })
  }
}
