import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { CustomersRepository } from "@/modules/customers/repositories/customers-repository"
import type { Customer } from "@/modules/customers/schemas/customer"

export class SetCustomerActiveUseCase {
  private readonly repository: CustomersRepository

  constructor(repository: CustomersRepository = new CustomersRepository()) {
    this.repository = repository
  }

  async execute(id: string, isActive: boolean): Promise<Result<Customer>> {
    const result = await this.repository.setActive(id, isActive)

    if (result.error) {
      return Err(getSupabaseErrorMessage(result.error))
    }

    if (!result.data) {
      return Err("Cliente não encontrado.")
    }

    return Ok(result.data)
  }
}
