import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { StockLocationsRepository } from "@/modules/inventory/repositories/stock-locations-repository"
import type { StockLocation } from "@/modules/inventory/schemas/stock-location"

export class ListStockLocationsUseCase {
  private readonly repository: StockLocationsRepository

  constructor(
    repository: StockLocationsRepository = new StockLocationsRepository(),
  ) {
    this.repository = repository
  }

  async execute(): Promise<Result<StockLocation[]>> {
    const { data, error } = await this.repository.list()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(data)
  }
}
