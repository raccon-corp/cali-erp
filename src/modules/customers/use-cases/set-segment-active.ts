import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { CustomersRepository } from "@/modules/customers/repositories/customers-repository"
import type { CustomerSegment } from "@/modules/customers/schemas/customer"

export class SetCustomerSegmentActiveUseCase {
  private readonly repository: CustomersRepository

  constructor(repository: CustomersRepository = new CustomersRepository()) {
    this.repository = repository
  }

  async execute(id: string, isActive: boolean): Promise<Result<CustomerSegment>> {
    const result = await this.repository.setSegmentActive(id, isActive)

    if (result.error) {
      return Err(getSupabaseErrorMessage(result.error))
    }

    if (!result.data) {
      return Err("Segmento não encontrado.")
    }

    return Ok(result.data)
  }
}
