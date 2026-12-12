import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PriceHistoryRepository } from "@/modules/pricing/repositories/price-history-repository"
import type { PriceHistoryEntry } from "@/modules/pricing/schemas/price-history"

export class ListPriceHistoryUseCase {
  private readonly repository: PriceHistoryRepository

  constructor(repository: PriceHistoryRepository = new PriceHistoryRepository()) {
    this.repository = repository
  }

  async execute(variantId: string): Promise<Result<PriceHistoryEntry[]>> {
    if (!variantId) {
      return Err("Informe a variação.")
    }

    const { data, error } = await this.repository.listByVariant(variantId)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(data)
  }
}
