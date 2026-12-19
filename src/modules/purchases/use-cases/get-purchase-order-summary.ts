import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PurchaseOrdersRepository } from "@/modules/purchases/repositories/purchase-orders-repository"

export type PurchaseOrderSummary = {
  draft: number
  ordered: number
  partiallyReceived: number
  received: number
  cancelled: number
}

export class GetPurchaseOrderSummaryUseCase {
  private readonly repository: PurchaseOrdersRepository

  constructor(
    repository: PurchaseOrdersRepository = new PurchaseOrdersRepository(),
  ) {
    this.repository = repository
  }

  async execute(): Promise<Result<PurchaseOrderSummary>> {
    const { data, error } = await this.repository.summary()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({
      draft: data["draft"] ?? 0,
      ordered: data["ordered"] ?? 0,
      partiallyReceived: data["partially_received"] ?? 0,
      received: data["received"] ?? 0,
      cancelled: data["cancelled"] ?? 0,
    })
  }
}
