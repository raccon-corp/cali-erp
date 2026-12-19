import { registerActivity } from "@/infra/audit"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PaymentMethodsRepository } from "@/modules/settings/repositories/payment-methods-repository"
import type { PaymentMethod } from "@/modules/settings/schemas/payment-method"

export class SetPaymentMethodActiveUseCase {
  private readonly repository: PaymentMethodsRepository

  constructor(
    repository: PaymentMethodsRepository = new PaymentMethodsRepository(),
  ) {
    this.repository = repository
  }

  async execute(id: string, isActive: boolean): Promise<Result<PaymentMethod>> {
    const { data, error } = await this.repository.setActive(id, isActive)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Forma de pagamento não encontrada.")
    }

    await registerActivity({
      action: isActive ? "activate" : "deactivate",
      module: "settings",
      entity: "payment_methods",
      entityId: data.id,
      description: `Forma de pagamento ${data.name} ${isActive ? "ativada" : "desativada"}.`,
    })

    return Ok(data)
  }
}
