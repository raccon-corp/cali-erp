import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { Err, type Result } from "@/lib/result"
import { roundMoney } from "@/lib/money"
import type { Json } from "@/infra/supabase/database.types"
import { CashSessionsRepository } from "@/modules/sales/repositories/cash-sessions-repository"

export type CloseCashSessionInput = {
  sessionId: string
  closingAmount: number
  expectedAmount: number
  notes: string | null
  accountId: string | null
}

export class CloseCashSessionUseCase {
  private readonly repository: CashSessionsRepository

  constructor(repository: CashSessionsRepository = new CashSessionsRepository()) {
    this.repository = repository
  }

  async execute(
    input: CloseCashSessionInput,
  ): Promise<Result<{ difference: number }>> {
    if (!input.sessionId) {
      return Err("Sessão de caixa não informada.")
    }

    const actor = await getCurrentActor()

    const payload: Json = {
      session_id: input.sessionId,
      closing_amount: roundMoney(input.closingAmount),
      expected_amount: roundMoney(input.expectedAmount),
      closed_by: actor?.id ?? null,
      notes: input.notes,
      account_id: input.accountId,
    }

    const result = await this.repository.close(payload)

    if (result.error) {
      return result
    }

    await registerActivity({
      action: "fechar_caixa",
      module: "sales",
      entity: "cash_session",
      entityId: input.sessionId,
      description: `Caixa fechado com diferença de ${result.data.difference}.`,
      userId: actor?.id ?? null,
    })

    return result
  }
}
