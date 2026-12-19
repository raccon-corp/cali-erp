import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { computePurchaseOrderTotals } from "@/modules/purchases/lib/purchase-order-totals"
import { PurchaseOrdersRepository } from "@/modules/purchases/repositories/purchase-orders-repository"
import {
  updatePurchaseOrderInputSchema,
  type UpdatePurchaseOrderInput,
} from "@/modules/purchases/schemas/purchase-order"

export class UpdatePurchaseOrderUseCase {
  private readonly repository: PurchaseOrdersRepository

  constructor(
    repository: PurchaseOrdersRepository = new PurchaseOrdersRepository(),
  ) {
    this.repository = repository
  }

  async execute(
    input: UpdatePurchaseOrderInput,
  ): Promise<Result<{ id: string }>> {
    const parsed = updatePurchaseOrderInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados do pedido inválidos.")
    }

    const data = parsed.data

    const statusResult = await this.repository.findStatus(data.id)

    if (statusResult.error) {
      return Err(getSupabaseErrorMessage(statusResult.error))
    }

    if (!statusResult.data || statusResult.data !== "draft") {
      return Err("Somente pedidos em rascunho podem ser alterados.")
    }

    const totals = computePurchaseOrderTotals(
      data.items,
      data.discountAmount ?? 0,
      data.freightAmount ?? 0,
      data.otherCosts ?? 0,
    )

    const actor = await getCurrentActor()

    const { error } = await this.repository.update(
      data.id,
      {
        supplier_id: data.supplierId,
        status: data.status,
        order_date: data.orderDate,
        expected_date: data.expectedDate ?? null,
        payment_terms: data.paymentTerms ?? null,
        subtotal: totals.subtotal,
        discount_amount: data.discountAmount ?? 0,
        freight_amount: data.freightAmount ?? 0,
        other_costs: data.otherCosts ?? 0,
        total: totals.total,
        notes: data.notes ?? null,
        approved_by: data.status === "ordered" ? (actor?.id ?? null) : null,
      },
      totals.items.map((item) => ({
        variant_id: item.variantId,
        quantity: item.quantity,
        unit_cost: item.unitCost,
        discount_amount: item.discountAmount,
        total: item.total,
        received_quantity: 0,
      })),
    )

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    await registerActivity({
      action: "atualizar_pedido",
      module: "purchases",
      entity: "purchase_order",
      entityId: data.id,
      description: "Pedido de compra atualizado.",
      userId: actor?.id ?? null,
    })

    return Ok({ id: data.id })
  }
}
