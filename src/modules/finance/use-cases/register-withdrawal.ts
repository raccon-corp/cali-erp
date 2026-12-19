import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { registerActivity } from "@/infra/audit"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney } from "@/lib/money"
import { FinancialTransactionsRepository } from "@/modules/finance/repositories/financial-transactions-repository"
import {
  withdrawalInputSchema,
  type WithdrawalInput,
} from "@/modules/finance/schemas/financial-transaction"

export class RegisterWithdrawalUseCase {
  private readonly repository: FinancialTransactionsRepository

  constructor(
    repository: FinancialTransactionsRepository = new FinancialTransactionsRepository(),
  ) {
    this.repository = repository
  }

  async execute(input: WithdrawalInput): Promise<Result<{ id: string }>> {
    const parsed = withdrawalInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const withdrawal = parsed.data
    const actor = await getCurrentActor()

    const { data, error } = await this.repository.create({
      account_id: withdrawal.accountId,
      direction: "out",
      amount: roundMoney(withdrawal.amount),
      settled_at: new Date(`${withdrawal.settledAt}:00`).toISOString(),
      description: withdrawal.description?.trim() || "Retirada",
      origin: "withdrawal",
      created_by: actor?.id ?? null,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Não foi possível registrar a retirada.")
    }

    await registerActivity({
      action: "create",
      module: "finance",
      entity: "financial_transaction",
      entityId: data.id,
      description: "Retirada do fluxo de caixa",
      userId: actor?.id ?? null,
    })

    return Ok({ id: data.id })
  }
}
