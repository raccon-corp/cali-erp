import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { FinancialAccountsRepository } from "@/modules/finance/repositories/financial-accounts-repository"
import {
  updateFinancialAccountInputSchema,
  type UpdateFinancialAccountInput,
} from "@/modules/finance/schemas/financial-account"

export class UpdateFinancialAccountUseCase {
  private readonly repository: FinancialAccountsRepository

  constructor(repository: FinancialAccountsRepository = new FinancialAccountsRepository()) {
    this.repository = repository
  }

  async execute(input: UpdateFinancialAccountInput): Promise<Result<{ id: string }>> {
    const parsed = updateFinancialAccountInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados da conta inválidos.")
    }

    const account = parsed.data

    const { data, error } = await this.repository.update(account.id, {
      name: account.name,
      kind: account.kind,
      bank: account.bank ?? null,
      agency: account.agency ?? null,
      account_number: account.accountNumber ?? null,
      pix_key: account.pixKey ?? null,
      opening_balance: account.openingBalance,
      is_active: account.isActive ?? true,
      sort_order: account.sortOrder ?? 0,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Conta não encontrada.")
    }

    return Ok({ id: data.id })
  }
}
