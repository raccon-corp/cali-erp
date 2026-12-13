import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { StockReservationsRepository } from "@/modules/inventory/repositories/stock-reservations-repository"
import {
  stockReservationFiltersSchema,
  type StockReservationFilters,
} from "@/modules/inventory/schemas/stock-filters"
import type { StockReservationListResult } from "@/modules/inventory/schemas/stock-reservation"

export class ListStockReservationsUseCase {
  private readonly repository: StockReservationsRepository

  constructor(
    repository: StockReservationsRepository = new StockReservationsRepository(),
  ) {
    this.repository = repository
  }

  async execute(
    filters: StockReservationFilters,
  ): Promise<Result<StockReservationListResult>> {
    const parsed = stockReservationFiltersSchema.safeParse(filters)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Filtros inválidos.")
    }

    const { search, locationId, status, page, pageSize } = parsed.data

    const { data, total, error } = await this.repository.list({
      search,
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
