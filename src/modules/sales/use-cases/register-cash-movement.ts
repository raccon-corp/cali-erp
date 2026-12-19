import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney } from "@/lib/money"
import { CashSessionsRepository } from "@/modules/sales/repositories/cash-sessions-repository"
import {
  cashMovementInputSchema,
  type CashMovementInput,
} from "@/modules/sales/schemas/cash-session"

export class RegisterCashMovementUseCase {
  private readonly repository: CashSessionsRepository

  constructor(repository: CashSessionsRepository = new CashSessionsRepository()) {
    this.repository = repository
  }

  async execute(input: CashMovementInput): Promise<Result<null>> {
    const parsed = cashMovementInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const actor = await getCurrentActor()

    const result = await this.repository.registerMovement({
      sessionId: parsed.data.sessionId,
      type: parsed.data.type,
      amount: roundMoney(parsed.data.amount),
      description: parsed.data.description ?? null,
      createdBy: actor?.id ?? null,
    })

    if (result.error) {
      return Err(getSupabaseErrorMessage(result.error))
    }

    await registerActivity({
      action: parsed.data.type === "cash_in" ? "suprimento_caixa" : "sangria_caixa",
      module: "sales",
      entity: "cash_session",
      entityId: parsed.data.sessionId,
      description: `${parsed.data.type === "cash_in" ? "Suprimento" : "Sangria"} de ${parsed.data.amount}.`,
      userId: actor?.id ?? null,
    })

    return Ok(null)
  }
}
