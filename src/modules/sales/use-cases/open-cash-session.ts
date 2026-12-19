import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney } from "@/lib/money"
import { CashSessionsRepository } from "@/modules/sales/repositories/cash-sessions-repository"
import {
  openCashSessionInputSchema,
  type CashSession,
  type OpenCashSessionInput,
} from "@/modules/sales/schemas/cash-session"

export class OpenCashSessionUseCase {
  private readonly repository: CashSessionsRepository

  constructor(repository: CashSessionsRepository = new CashSessionsRepository()) {
    this.repository = repository
  }

  async execute(input: OpenCashSessionInput): Promise<Result<CashSession>> {
    const parsed = openCashSessionInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const codeResult = await this.repository.nextCode()

    if (codeResult.error) {
      return Err(getSupabaseErrorMessage(codeResult.error))
    }

    if (!codeResult.data) {
      return Err("Não foi possível gerar o código da sessão.")
    }

    const actor = await getCurrentActor()

    const created = await this.repository.create({
      code: codeResult.data,
      locationId: parsed.data.locationId,
      accountId: parsed.data.accountId,
      openingAmount: roundMoney(parsed.data.openingAmount),
      openedBy: actor?.id ?? null,
    })

    if (created.error) {
      return Err(getSupabaseErrorMessage(created.error))
    }

    if (!created.data) {
      return Err("Não foi possível abrir o caixa.")
    }

    await registerActivity({
      action: "abrir_caixa",
      module: "sales",
      entity: "cash_session",
      entityId: created.data.id,
      description: `Caixa ${created.data.code} aberto.`,
      userId: actor?.id ?? null,
    })

    return Ok(created.data)
  }
}
