import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PriceAdjustmentsRepository } from "@/modules/pricing/repositories/price-adjustments-repository"
import type { PriceAdjustmentListItem } from "@/modules/pricing/schemas/price-history"

export class ListPriceAdjustmentsUseCase {
  private readonly repository: PriceAdjustmentsRepository

  constructor(
    repository: PriceAdjustmentsRepository = new PriceAdjustmentsRepository(),
  ) {
    this.repository = repository
  }

  async execute(): Promise<Result<PriceAdjustmentListItem[]>> {
    const { data, error } = await this.repository.list()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(data)
  }
}
