import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PurchaseReceiptsRepository } from "@/modules/purchases/repositories/purchase-receipts-repository"
import type { PurchaseReceiptListItem } from "@/modules/purchases/schemas/purchase-receipt"

export class ListPurchaseReceiptsUseCase {
  private readonly repository: PurchaseReceiptsRepository

  constructor(
    repository: PurchaseReceiptsRepository = new PurchaseReceiptsRepository(),
  ) {
    this.repository = repository
  }

  async execute(params: {
    page: number
    pageSize: number
  }): Promise<Result<{ items: PurchaseReceiptListItem[]; total: number }>> {
    const { data, total, error } = await this.repository.list(params)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total })
  }
}
