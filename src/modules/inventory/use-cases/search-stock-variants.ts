import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { StockVariantsRepository } from "@/modules/inventory/repositories/stock-variants-repository"
import type { StockVariantSearchResult } from "@/modules/inventory/schemas/stock-variant"

const SEARCH_LIMIT = 20

export class SearchStockVariantsUseCase {
  private readonly repository: StockVariantsRepository

  constructor(
    repository: StockVariantsRepository = new StockVariantsRepository(),
  ) {
    this.repository = repository
  }

  async execute(
    search: string,
    locationId: string | null,
  ): Promise<Result<StockVariantSearchResult[]>> {
    const { data, error } = await this.repository.search({
      search,
      locationId,
      limit: SEARCH_LIMIT,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(data)
  }
}
