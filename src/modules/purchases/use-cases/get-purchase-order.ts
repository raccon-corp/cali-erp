import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PurchaseOrdersRepository } from "@/modules/purchases/repositories/purchase-orders-repository"
import type { PurchaseOrderDetail } from "@/modules/purchases/schemas/purchase-order"

export class GetPurchaseOrderUseCase {
  private readonly repository: PurchaseOrdersRepository

  constructor(
    repository: PurchaseOrdersRepository = new PurchaseOrdersRepository(),
  ) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<PurchaseOrderDetail>> {
    const { data, error } = await this.repository.findById(id)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Pedido de compra não encontrado.")
    }

    return Ok(data)
  }
}
