import { getCurrentActor } from "@/infra/supabase/current-user"
import { callRpc } from "@/infra/rpc"
import { registerActivity } from "@/infra/audit"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney } from "@/lib/money"
import {
  settlePayableInputSchema,
  type SettlePayableInput,
} from "@/modules/finance/schemas/payable"

export class SettlePayableUseCase {
  async execute(input: SettlePayableInput): Promise<Result<{ paymentId: string }>> {
    const parsed = settlePayableInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const payload = parsed.data
    const actor = await getCurrentActor()

    const result = await callRpc<{ payment_id?: string }>("settle_payable", {
      installment_id: payload.installmentId,
      account_id: payload.accountId ?? null,
      amount: roundMoney(payload.amount),
      interest_amount: roundMoney(payload.interestAmount ?? 0),
      fine_amount: roundMoney(payload.fineAmount ?? 0),
      discount_amount: roundMoney(payload.discountAmount ?? 0),
      notes: payload.notes ?? null,
      created_by: actor?.id ?? null,
    })

    if (result.error) {
      return result
    }

    await registerActivity({
      action: "pay",
      module: "finance",
      entity: "payable_payment",
      entityId: result.data.payment_id ?? null,
      description: "Pagamento de conta a pagar",
      userId: actor?.id ?? null,
    })

    return Ok({ paymentId: result.data.payment_id ?? "" })
  }
}
