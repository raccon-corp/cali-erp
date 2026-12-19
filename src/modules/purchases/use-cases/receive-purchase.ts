import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import type { Json } from "@/infra/supabase/database.types"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney, roundQuantity } from "@/lib/money"
import { PurchaseReceiptsRepository } from "@/modules/purchases/repositories/purchase-receipts-repository"
import {
  purchaseReceiptInputSchema,
  type PurchaseReceiptInput,
} from "@/modules/purchases/schemas/purchase-receipt"

export class ReceivePurchaseUseCase {
  private readonly repository: PurchaseReceiptsRepository

  constructor(
    repository: PurchaseReceiptsRepository = new PurchaseReceiptsRepository(),
  ) {
    this.repository = repository
  }

  async execute(
    input: PurchaseReceiptInput,
  ): Promise<Result<{ receiptId: string; code: string }>> {
    const parsed = purchaseReceiptInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados do recebimento inválidos.")
    }

    const data = parsed.data

    const codeResult = await this.repository.nextCode()

    if (codeResult.error) {
      return Err(getSupabaseErrorMessage(codeResult.error))
    }

    if (!codeResult.data) {
      return Err("Não foi possível gerar o código do recebimento.")
    }

    const actor = await getCurrentActor()

    const items = data.items.map((item) => {
      const quantity = roundQuantity(item.quantity)
      const unitCost = roundMoney(item.unitCost)

      return {
        order_item_id: item.orderItemId,
        variant_id: item.variantId,
        quantity,
        unit_cost: unitCost,
        total: roundMoney(quantity * unitCost),
      }
    })

    let payables: Json = null

    if (data.generatePayable && data.payable) {
      const payableCodeResult = await this.repository.payableCode()

      if (payableCodeResult.error) {
        return Err(getSupabaseErrorMessage(payableCodeResult.error))
      }

      payables = {
        code: payableCodeResult.data ?? "",
        description: data.payable.description ?? null,
        competence_date: data.payable.competenceDate ?? null,
        total_amount: roundMoney(data.payable.totalAmount),
        installments: data.payable.installments.map((installment) => ({
          number: installment.number,
          due_date: installment.dueDate,
          amount: roundMoney(installment.amount),
        })),
      }
    }

    const payload: Json = {
      order_id: data.orderId,
      code: codeResult.data,
      location_id: data.locationId,
      received_at: data.receivedAt ?? null,
      received_by: actor?.id ?? null,
      invoice_number: data.invoiceNumber ?? null,
      invoice_date: data.invoiceDate ?? null,
      notes: data.notes ?? null,
      items,
      payables,
    }

    const result = await this.repository.receive(payload)

    if (result.error) {
      return result
    }

    await registerActivity({
      action: "receber_pedido",
      module: "purchases",
      entity: "purchase_receipt",
      entityId: result.data.receiptId,
      description: `Recebimento ${result.data.code} registrado.`,
      userId: actor?.id ?? null,
    })

    return Ok(result.data)
  }
}
