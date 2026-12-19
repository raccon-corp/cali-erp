import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { registerActivity } from "@/infra/audit"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney } from "@/lib/money"
import { PayablesRepository } from "@/modules/finance/repositories/payables-repository"
import {
  createPayableInputSchema,
  type CreatePayableInput,
} from "@/modules/finance/schemas/payable"

export class CreatePayableUseCase {
  private readonly repository: PayablesRepository

  constructor(repository: PayablesRepository = new PayablesRepository()) {
    this.repository = repository
  }

  async execute(input: CreatePayableInput): Promise<Result<{ id: string; code: string }>> {
    const parsed = createPayableInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const payable = parsed.data
    const actor = await getCurrentActor()

    const { data: code, error: codeError } = await this.repository.nextCode()

    if (codeError) {
      return Err(getSupabaseErrorMessage(codeError))
    }

    if (!code) {
      return Err("Não foi possível gerar o código da conta.")
    }

    const { data, error } = await this.repository.create(
      {
        code,
        supplier_id: payable.supplierId ?? null,
        category_id: payable.categoryId ?? null,
        origin: "manual",
        description: payable.description?.trim() || null,
        document_date: payable.documentDate ?? null,
        competence_date: payable.competenceDate ?? null,
        total_amount: roundMoney(payable.totalAmount),
        paid_amount: 0,
        status: "open",
        notes: payable.notes?.trim() || null,
        created_by: actor?.id ?? null,
      },
      payable.installments.map((item) => ({
        number: item.number,
        due_date: item.dueDate,
        amount: roundMoney(item.amount),
        paid_amount: 0,
        status: "open",
      })),
    )

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Não foi possível criar a conta a pagar.")
    }

    await registerActivity({
      action: "create",
      module: "finance",
      entity: "payable",
      entityId: data.id,
      description: `Conta a pagar ${code}`,
      userId: actor?.id ?? null,
    })

    return Ok({ id: data.id, code })
  }
}
