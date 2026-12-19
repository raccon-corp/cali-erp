import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PurchaseOrdersRepository } from "@/modules/purchases/repositories/purchase-orders-repository"
import type {
  PurchaseOrderFilters,
  PurchaseOrderListItem,
} from "@/modules/purchases/schemas/purchase-order"

export class ListPurchaseOrdersUseCase {
  private readonly repository: PurchaseOrdersRepository

  constructor(
    repository: PurchaseOrdersRepository = new PurchaseOrdersRepository(),
  ) {
    this.repository = repository
  }

  async execute(
    filters: PurchaseOrderFilters,
  ): Promise<Result<{ items: PurchaseOrderListItem[]; total: number }>> {
    const { data, total, error } = await this.repository.list(filters)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total })
  }
}
