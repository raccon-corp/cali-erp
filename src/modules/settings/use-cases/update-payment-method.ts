import { registerActivity } from "@/infra/audit"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import {
  PaymentMethodsRepository,
  type FeeTierInsert,
} from "@/modules/settings/repositories/payment-methods-repository"
import {
  updatePaymentMethodInputSchema,
  type PaymentMethod,
  type UpdatePaymentMethodInput,
} from "@/modules/settings/schemas/payment-method"

export class UpdatePaymentMethodUseCase {
  private readonly repository: PaymentMethodsRepository

  constructor(
    repository: PaymentMethodsRepository = new PaymentMethodsRepository(),
  ) {
    this.repository = repository
  }

  async execute(
    input: UpdatePaymentMethodInput,
  ): Promise<Result<PaymentMethod>> {
    const parsed = updatePaymentMethodInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(
        parsed.error.issues[0]?.message ??
          "Dados da forma de pagamento inválidos.",
      )
    }

    const { id, name, kind, feePercent, maxInstallments, isActive, sortOrder, feeTiers } =
      parsed.data

    const existing = await this.repository.nameExists(name, id)

    if (existing.error) {
      return Err(getSupabaseErrorMessage(existing.error))
    }

    if (existing.data) {
      return Err("Já existe uma forma de pagamento com este nome.")
    }

    const tiers: FeeTierInsert[] = feeTiers.map((tier) => ({
      minInstallments: tier.minInstallments,
      maxInstallments: tier.maxInstallments,
      feePercent: tier.feePercent,
    }))

    const { data, error } = await this.repository.update(
      id,
      {
        name,
        kind,
        fee_percent: feePercent,
        max_installments: maxInstallments,
        is_active: isActive ?? true,
        sort_order: sortOrder ?? 0,
      },
      tiers,
    )

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Forma de pagamento não encontrada.")
    }

    await registerActivity({
      action: "update",
      module: "settings",
      entity: "payment_methods",
      entityId: data.id,
      description: `Forma de pagamento atualizada: ${data.name}.`,
    })

    return Ok(data)
  }
}
