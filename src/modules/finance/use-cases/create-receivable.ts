import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { registerActivity } from "@/infra/audit"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney, roundPercent } from "@/lib/money"
import { ReceivablesRepository } from "@/modules/finance/repositories/receivables-repository"
import {
  createReceivableInputSchema,
  type CreateReceivableInput,
} from "@/modules/finance/schemas/receivable"

export class CreateReceivableUseCase {
  private readonly repository: ReceivablesRepository

  constructor(repository: ReceivablesRepository = new ReceivablesRepository()) {
    this.repository = repository
  }

  async execute(
    input: CreateReceivableInput,
  ): Promise<Result<{ id: string; code: string }>> {
    const parsed = createReceivableInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const receivable = parsed.data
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
        customer_id: receivable.customerId ?? null,
        category_id: receivable.categoryId ?? null,
        origin: "manual",
        description: receivable.description?.trim() || null,
        document_date: receivable.documentDate ?? null,
        competence_date: receivable.competenceDate ?? null,
        total_amount: roundMoney(receivable.totalAmount),
        paid_amount: 0,
        status: "open",
        notes: receivable.notes?.trim() || null,
        created_by: actor?.id ?? null,
      },
      receivable.installments.map((item) => ({
        number: item.number,
        kind: item.kind,
        due_date: item.dueDate,
        expected_settlement_date: item.expectedSettlementDate ?? null,
        amount: roundMoney(item.amount),
        paid_amount: 0,
        fee_percent: roundPercent(item.feePercent ?? 0),
        fee_amount: roundMoney(item.feeAmount ?? 0),
        net_amount: roundMoney(item.netAmount ?? 0),
        status: "open",
      })),
    )

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Não foi possível criar a conta a receber.")
    }

    await registerActivity({
      action: "create",
      module: "finance",
      entity: "receivable",
      entityId: data.id,
      description: `Conta a receber ${code}`,
      userId: actor?.id ?? null,
    })

    return Ok({ id: data.id, code })
  }
}
