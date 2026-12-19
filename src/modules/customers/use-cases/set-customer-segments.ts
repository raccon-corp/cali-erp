import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { CustomersRepository } from "@/modules/customers/repositories/customers-repository"
import type { CustomerSegmentRef } from "@/modules/customers/schemas/customer"

export class SetCustomerSegmentsUseCase {
  private readonly repository: CustomersRepository

  constructor(repository: CustomersRepository = new CustomersRepository()) {
    this.repository = repository
  }

  async execute(
    customerId: string,
    segmentIds: string[],
  ): Promise<Result<CustomerSegmentRef[]>> {
    const result = await this.repository.setCustomerSegments(customerId, segmentIds)

    if (result.error) {
      return Err(getSupabaseErrorMessage(result.error))
    }

    const segments = await this.repository.listSegmentsByCustomer(customerId)

    if (segments.error) {
      return Err(getSupabaseErrorMessage(segments.error))
    }

    return Ok(segments.data)
  }
}
