import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { registerActivity } from "@/infra/audit"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney } from "@/lib/money"
import { FinancialTransactionsRepository } from "@/modules/finance/repositories/financial-transactions-repository"
import {
  registerTransactionInputSchema,
  type RegisterTransactionInput,
} from "@/modules/finance/schemas/financial-transaction"

export class RegisterFinancialTransactionUseCase {
  private readonly repository: FinancialTransactionsRepository

  constructor(
    repository: FinancialTransactionsRepository = new FinancialTransactionsRepository(),
  ) {
    this.repository = repository
  }

  async execute(input: RegisterTransactionInput): Promise<Result<{ id: string }>> {
    const parsed = registerTransactionInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const tx = parsed.data
    const actor = await getCurrentActor()

    const { data, error } = await this.repository.create({
      account_id: tx.accountId,
      direction: tx.direction,
      amount: roundMoney(tx.amount),
      settled_at: new Date(`${tx.settledAt}:00`).toISOString(),
      competence_date: tx.competenceDate ?? null,
      category_id: tx.categoryId ?? null,
      description: tx.description?.trim() || null,
      origin: "manual",
      created_by: actor?.id ?? null,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Não foi possível registrar a movimentação.")
    }

    await registerActivity({
      action: "create",
      module: "finance",
      entity: "financial_transaction",
      entityId: data.id,
      description: "Lançamento manual no fluxo de caixa",
      userId: actor?.id ?? null,
    })

    return Ok({ id: data.id })
  }
}
