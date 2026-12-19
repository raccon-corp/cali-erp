import { getCurrentActor } from "@/infra/supabase/current-user"
import { callRpc } from "@/infra/rpc"
import { registerActivity } from "@/infra/audit"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney } from "@/lib/money"
import {
  settleCardReceivableInputSchema,
  type SettleCardReceivableInput,
} from "@/modules/finance/schemas/receivable"

export class SettleCardReceivableUseCase {
  async execute(
    input: SettleCardReceivableInput,
  ): Promise<Result<{ settlementId: string }>> {
    const parsed = settleCardReceivableInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const payload = parsed.data
    const actor = await getCurrentActor()

    const result = await callRpc<{ settlement_id?: string }>(
      "settle_card_receivable",
      {
        installment_id: payload.installmentId,
        account_id: payload.accountId,
        amount: roundMoney(payload.amount),
        notes: payload.notes ?? null,
        created_by: actor?.id ?? null,
      },
    )

    if (result.error) {
      return result
    }

    await registerActivity({
      action: "settle",
      module: "finance",
      entity: "receivable_settlement",
      entityId: result.data.settlement_id ?? null,
      description: "Liquidação de recebível de cartão",
      userId: actor?.id ?? null,
    })

    return Ok({ settlementId: result.data.settlement_id ?? "" })
  }
}
