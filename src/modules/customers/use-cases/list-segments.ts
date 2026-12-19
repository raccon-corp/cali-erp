import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { CustomersRepository } from "@/modules/customers/repositories/customers-repository"
import type { CustomerSegment } from "@/modules/customers/schemas/customer"

export class ListCustomerSegmentsUseCase {
  private readonly repository: CustomersRepository

  constructor(repository: CustomersRepository = new CustomersRepository()) {
    this.repository = repository
  }

  async execute(): Promise<Result<CustomerSegment[]>> {
    const { data, error } = await this.repository.listSegments()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(data)
  }
}
