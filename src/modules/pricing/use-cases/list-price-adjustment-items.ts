import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PriceAdjustmentsRepository } from "@/modules/pricing/repositories/price-adjustments-repository"
import type { PriceAdjustmentItem } from "@/modules/pricing/schemas/price-history"

export class ListPriceAdjustmentItemsUseCase {
  private readonly repository: PriceAdjustmentsRepository

  constructor(
    repository: PriceAdjustmentsRepository = new PriceAdjustmentsRepository(),
  ) {
    this.repository = repository
  }

  async execute(adjustmentId: string): Promise<Result<PriceAdjustmentItem[]>> {
    if (!adjustmentId) {
      return Err("Informe o reajuste.")
    }

    const { data, error } = await this.repository.findItems(adjustmentId)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(data)
  }
}
