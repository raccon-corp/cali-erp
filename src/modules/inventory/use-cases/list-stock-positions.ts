import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { StockItemsRepository } from "@/modules/inventory/repositories/stock-items-repository"
import {
  stockPositionFiltersSchema,
  type StockPositionFilters,
} from "@/modules/inventory/schemas/stock-filters"
import type { StockPositionListResult } from "@/modules/inventory/schemas/stock-position"

export class ListStockPositionsUseCase {
  private readonly repository: StockItemsRepository

  constructor(repository: StockItemsRepository = new StockItemsRepository()) {
    this.repository = repository
  }

  async execute(
    filters: StockPositionFilters,
  ): Promise<Result<StockPositionListResult>> {
    const parsed = stockPositionFiltersSchema.safeParse(filters)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Filtros inválidos.")
    }

    const { search, locationId, categoryId, status, activeOnly, page, pageSize } =
      parsed.data

    const { data, total, error } = await this.repository.listPositions({
      search,
      locationId,
      categoryId,
      status,
      activeOnly,
      page,
      pageSize,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total, page, pageSize })
  }
}
