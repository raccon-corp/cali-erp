import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney } from "@/lib/money"
import { ReceivablesRepository } from "@/modules/finance/repositories/receivables-repository"
import {
  updateReceivableInputSchema,
  type UpdateReceivableInput,
} from "@/modules/finance/schemas/receivable"

export class UpdateReceivableUseCase {
  private readonly repository: ReceivablesRepository

  constructor(repository: ReceivablesRepository = new ReceivablesRepository()) {
    this.repository = repository
  }

  async execute(input: UpdateReceivableInput): Promise<Result<{ id: string }>> {
    const parsed = updateReceivableInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const receivable = parsed.data

    const { data, error } = await this.repository.update(receivable.id, {
      customer_id: receivable.customerId ?? null,
      category_id: receivable.categoryId ?? null,
      description: receivable.description?.trim() || null,
      document_date: receivable.documentDate ?? null,
      competence_date: receivable.competenceDate ?? null,
      total_amount: roundMoney(receivable.totalAmount),
      notes: receivable.notes?.trim() || null,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Conta a receber não encontrada.")
    }

    return Ok({ id: data.id })
  }
}
