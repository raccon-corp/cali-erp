import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { StockTransfersRepository } from "@/modules/inventory/repositories/stock-transfers-repository"
import {
  stockTransferFiltersSchema,
  type StockTransferFilters,
} from "@/modules/inventory/schemas/stock-filters"
import type { StockTransferListResult } from "@/modules/inventory/schemas/stock-transfer"

export class ListStockTransfersUseCase {
  private readonly repository: StockTransfersRepository

  constructor(
    repository: StockTransfersRepository = new StockTransfersRepository(),
  ) {
    this.repository = repository
  }

  async execute(
    filters: StockTransferFilters,
  ): Promise<Result<StockTransferListResult>> {
    const parsed = stockTransferFiltersSchema.safeParse(filters)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Filtros inválidos.")
    }

    const { locationId, status, page, pageSize } = parsed.data

    const { data, total, error } = await this.repository.list({
      locationId,
      status,
      page,
      pageSize,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total, page, pageSize })
  }
}
