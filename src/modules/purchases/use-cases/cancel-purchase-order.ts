import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PurchaseOrdersRepository } from "@/modules/purchases/repositories/purchase-orders-repository"

export class CancelPurchaseOrderUseCase {
  private readonly repository: PurchaseOrdersRepository

  constructor(
    repository: PurchaseOrdersRepository = new PurchaseOrdersRepository(),
  ) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<{ id: string }>> {
    const statusResult = await this.repository.findStatus(id)

    if (statusResult.error) {
      return Err(getSupabaseErrorMessage(statusResult.error))
    }

    if (!statusResult.data) {
      return Err("Pedido de compra não encontrado.")
    }

    if (statusResult.data !== "draft" && statusResult.data !== "ordered") {
      return Err("Somente pedidos em rascunho ou confirmados podem ser cancelados.")
    }

    const { data, error } = await this.repository.cancel(id)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Não foi possível cancelar o pedido.")
    }

    const actor = await getCurrentActor()

    await registerActivity({
      action: "cancelar_pedido",
      module: "purchases",
      entity: "purchase_order",
      entityId: id,
      description: "Pedido de compra cancelado.",
      userId: actor?.id ?? null,
    })

    return Ok(data)
  }
}
