import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, type Result } from "@/lib/result"
import { roundMoney } from "@/lib/money"
import type { Json } from "@/infra/supabase/database.types"
import { buildReceivableInstallments } from "@/modules/sales/lib/payment"
import { SalesRepository } from "@/modules/sales/repositories/sales-repository"
import {
  confirmSaleInputSchema,
  type ConfirmSaleInput,
} from "@/modules/sales/schemas/confirm-sale"

const IMMEDIATE_KINDS = new Set(["cash", "pix", "debit", "transfer", "other"])

export class ConfirmSaleUseCase {
  private readonly repository: SalesRepository

  constructor(repository: SalesRepository = new SalesRepository()) {
    this.repository = repository
  }

  async execute(
    input: ConfirmSaleInput,
  ): Promise<Result<{ saleId: string; code: string }>> {
    const parsed = confirmSaleInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados da venda inválidos.")
    }

    const data = parsed.data
    const actor = await getCurrentActor()

    const codeResult = await this.repository.nextCode()

    if (codeResult.error) {
      return Err(getSupabaseErrorMessage(codeResult.error))
    }

    if (!codeResult.data) {
      return Err("Não foi possível gerar o código da venda.")
    }

    const items = data.items.map((item) => ({
      item_type: item.itemType,
      variant_id: item.variantId,
      kit_id: item.kitId,
      quantity: item.quantity,
      unit_price: roundMoney(item.unitPrice),
      discount_amount: roundMoney(item.discountAmount),
      total: roundMoney(item.total),
      promotion_id: item.promotionId,
      original_unit_price: item.originalUnitPrice,
      sort_order: item.sortOrder,
      components: item.components.map((component) => ({
        variant_id: component.variantId,
        quantity: component.quantity,
      })),
    }))

    const payments = data.payments.map((payment) => ({
      payment_method_id: payment.paymentMethodId,
      amount: roundMoney(payment.amount),
      installments: payment.installments,
      fee_percent: payment.feePercent,
      fee_amount: roundMoney(payment.feeAmount),
      net_amount: roundMoney(payment.netAmount),
      description: payment.description,
    }))

    let receivable: Json = null

    const creditPayments = data.payments.filter(
      (payment) => payment.kind === "credit",
    )

    if (creditPayments.length > 0) {
      const receivableCode = await this.repository.nextReceivableCode()

      if (receivableCode.error) {
        return Err(getSupabaseErrorMessage(receivableCode.error))
      }

      const installments: {
        number: number
        kind: string
        due_date: string
        expected_settlement_date: string | null
        amount: number
        fee_percent: number
        fee_amount: number
        net_amount: number
      }[] = []

      let number = 0
      let totalAmount = 0

      for (const payment of creditPayments) {
        totalAmount = roundMoney(totalAmount + payment.amount)

        const drafts = buildReceivableInstallments({
          amount: payment.amount,
          installments: payment.installments,
          feePercent: payment.feePercent,
          kind: "credit",
        })

        for (const draft of drafts) {
          number += 1
          installments.push({
            number,
            kind: draft.kind,
            due_date: draft.dueDate,
            expected_settlement_date: null,
            amount: draft.amount,
            fee_percent: draft.feePercent,
            fee_amount: draft.feeAmount,
            net_amount: draft.netAmount,
          })
        }
      }

      receivable = {
        code: receivableCode.data ?? "",
        customer_id: data.customerId,
        description: `Venda ${codeResult.data}`,
        competence_date: data.saleDate.slice(0, 10),
        total_amount: totalAmount,
        installments,
      }
    }

    const transactions: {
      account_id: string | null
      direction: string
      amount: number
      description: string | null
      origin: string
    }[] = []

    if (data.accountId) {
      for (const payment of data.payments) {
        if (IMMEDIATE_KINDS.has(payment.kind)) {
          transactions.push({
            account_id: data.accountId,
            direction: "in",
            amount: roundMoney(payment.netAmount),
            description: `Venda ${codeResult.data}`,
            origin: "sale",
          })
        }
      }
    }

    const cashMovements = data.payments.map((payment) => ({
      type: "sale",
      amount: roundMoney(payment.amount),
      description: `Venda ${codeResult.data}`,
      payment_method_id: payment.paymentMethodId,
    }))

    const payload: Json = {
      sale: {
        code: codeResult.data,
        cash_session_id: data.cashSessionId,
        location_id: data.locationId,
        customer_id: data.customerId,
        seller_id: actor?.id ?? null,
        sale_date: data.saleDate,
        subtotal: roundMoney(data.subtotal),
        discount_amount: roundMoney(data.discountAmount),
        discount_authorized_by: data.discountAuthorizedBy,
        total: roundMoney(data.total),
        notes: data.notes,
        created_by: actor?.id ?? null,
      },
      items,
      payments,
      receivable,
      transactions,
      cash_movements: cashMovements,
    }

    const result = await this.repository.confirm(payload)

    if (result.error) {
      return result
    }

    await registerActivity({
      action: "confirmar_venda",
      module: "sales",
      entity: "sale",
      entityId: result.data.saleId,
      description: `Venda ${result.data.code} confirmada.`,
      userId: actor?.id ?? null,
    })

    return result
  }
}
