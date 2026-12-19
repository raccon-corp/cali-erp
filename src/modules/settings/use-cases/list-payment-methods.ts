import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PaymentMethodsRepository } from "@/modules/settings/repositories/payment-methods-repository"
import type { PaymentMethod } from "@/modules/settings/schemas/payment-method"

export class ListPaymentMethodsUseCase {
  private readonly repository: PaymentMethodsRepository

  constructor(
    repository: PaymentMethodsRepository = new PaymentMethodsRepository(),
  ) {
    this.repository = repository
  }

  async execute(): Promise<Result<PaymentMethod[]>> {
    const { data, error } = await this.repository.list()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(data)
  }
}
