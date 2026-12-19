import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { registerActivity } from "@/infra/audit"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney } from "@/lib/money"
import { FinancialTransactionsRepository } from "@/modules/finance/repositories/financial-transactions-repository"
import {
  transferInputSchema,
  type TransferInput,
} from "@/modules/finance/schemas/financial-transaction"

export class TransferBetweenAccountsUseCase {
  private readonly repository: FinancialTransactionsRepository

  constructor(
    repository: FinancialTransactionsRepository = new FinancialTransactionsRepository(),
  ) {
    this.repository = repository
  }

  async execute(input: TransferInput): Promise<Result<{ groupId: string }>> {
    const parsed = transferInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const transfer = parsed.data

    if (transfer.fromAccountId === transfer.toAccountId) {
      return Err("As contas de origem e destino devem ser diferentes.")
    }

    const actor = await getCurrentActor()
    const amount = roundMoney(transfer.amount)
    const settledAt = new Date(`${transfer.settledAt}:00`).toISOString()
    const groupId = crypto.randomUUID()
    const description = transfer.description?.trim() || "Transferência entre contas"

    const { error } = await this.repository.createMany([
      {
        account_id: transfer.fromAccountId,
        direction: "out",
        amount,
        settled_at: settledAt,
        description,
        origin: "transfer",
        transfer_group_id: groupId,
        created_by: actor?.id ?? null,
      },
      {
        account_id: transfer.toAccountId,
        direction: "in",
        amount,
        settled_at: settledAt,
        description,
        origin: "transfer",
        transfer_group_id: groupId,
        created_by: actor?.id ?? null,
      },
    ])

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    await registerActivity({
      action: "create",
      module: "finance",
      entity: "financial_transaction",
      entityId: groupId,
      description: "Transferência entre contas",
      userId: actor?.id ?? null,
    })

    return Ok({ groupId })
  }
}
