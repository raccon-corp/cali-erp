import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PaymentMethodsRepository } from "@/modules/pricing/repositories/payment-methods-repository"
import {
  type PaymentMethod,
  type UpdatePaymentMethodInput,
  updatePaymentMethodInputSchema,
} from "@/modules/pricing/schemas/payment-method"

export class UpdatePaymentMethodUseCase {
  private readonly repository: PaymentMethodsRepository

  constructor(
    repository: PaymentMethodsRepository = new PaymentMethodsRepository(),
  ) {
    this.repository = repository
  }

  async execute(input: UpdatePaymentMethodInput): Promise<Result<PaymentMethod>> {
    const parsed = updatePaymentMethodInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(
        parsed.error.issues[0]?.message ?? "Dados da forma de pagamento inválidos.",
      )
    }

    const { id, name, feePercent, maxInstallments, isActive, sortOrder } =
      parsed.data

    const { data, error } = await this.repository.update(id, {
      name,
      fee_percent: feePercent,
      max_installments: maxInstallments,
      is_active: isActive ?? true,
      sort_order: sortOrder ?? 0,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Forma de pagamento não encontrada.")
    }

    return Ok(data)
  }
}
