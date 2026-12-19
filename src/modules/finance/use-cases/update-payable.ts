import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney } from "@/lib/money"
import { PayablesRepository } from "@/modules/finance/repositories/payables-repository"
import {
  updatePayableInputSchema,
  type UpdatePayableInput,
} from "@/modules/finance/schemas/payable"

export class UpdatePayableUseCase {
  private readonly repository: PayablesRepository

  constructor(repository: PayablesRepository = new PayablesRepository()) {
    this.repository = repository
  }

  async execute(input: UpdatePayableInput): Promise<Result<{ id: string }>> {
    const parsed = updatePayableInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const payable = parsed.data

    const { data, error } = await this.repository.update(payable.id, {
      supplier_id: payable.supplierId ?? null,
      category_id: payable.categoryId ?? null,
      description: payable.description?.trim() || null,
      document_date: payable.documentDate ?? null,
      competence_date: payable.competenceDate ?? null,
      total_amount: roundMoney(payable.totalAmount),
      notes: payable.notes?.trim() || null,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Conta a pagar não encontrada.")
    }

    return Ok({ id: data.id })
  }
}
