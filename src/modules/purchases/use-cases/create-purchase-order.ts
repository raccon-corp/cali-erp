import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { computePurchaseOrderTotals } from "@/modules/purchases/lib/purchase-order-totals"
import { PurchaseOrdersRepository } from "@/modules/purchases/repositories/purchase-orders-repository"
import {
  purchaseOrderInputSchema,
  type PurchaseOrderInput,
} from "@/modules/purchases/schemas/purchase-order"

export class CreatePurchaseOrderUseCase {
  private readonly repository: PurchaseOrdersRepository

  constructor(
    repository: PurchaseOrdersRepository = new PurchaseOrdersRepository(),
  ) {
    this.repository = repository
  }

  async execute(
    input: PurchaseOrderInput,
  ): Promise<Result<{ id: string; code: string }>> {
    const parsed = purchaseOrderInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados do pedido inválidos.")
    }

    const data = parsed.data

    const totals = computePurchaseOrderTotals(
      data.items,
      data.discountAmount ?? 0,
      data.freightAmount ?? 0,
      data.otherCosts ?? 0,
    )

    const codeResult = await this.repository.nextCode()

    if (codeResult.error) {
      return Err(getSupabaseErrorMessage(codeResult.error))
    }

    if (!codeResult.data) {
      return Err("Não foi possível gerar o código do pedido.")
    }

    const actor = await getCurrentActor()

    const { data: created, error } = await this.repository.create(
      {
        code: codeResult.data,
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
        created_by: actor?.id ?? null,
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

    if (!created) {
      return Err("Não foi possível criar o pedido.")
    }

    await registerActivity({
      action: data.status === "ordered" ? "confirmar_pedido" : "criar_pedido",
      module: "purchases",
      entity: "purchase_order",
      entityId: created.id,
      description: `Pedido de compra ${created.code} criado.`,
      userId: actor?.id ?? null,
    })

    return Ok(created)
  }
}
