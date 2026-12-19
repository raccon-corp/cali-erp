import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { computeCustomerIndicators } from "@/modules/customers/lib/customer-indicators"
import { CustomersRepository } from "@/modules/customers/repositories/customers-repository"
import type { CustomerDetail } from "@/modules/customers/schemas/customer"

export class GetCustomerDetailUseCase {
  private readonly repository: CustomersRepository

  constructor(repository: CustomersRepository = new CustomersRepository()) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<CustomerDetail>> {
    const customer = await this.repository.findById(id)

    if (customer.error) {
      return Err(getSupabaseErrorMessage(customer.error))
    }

    if (!customer.data) {
      return Err("Cliente não encontrado.")
    }

    const [segments, notes, purchases] = await Promise.all([
      this.repository.listSegmentsByCustomer(id),
      this.repository.listNotes(id),
      this.repository.listPurchases(id),
    ])

    if (segments.error) {
      return Err(getSupabaseErrorMessage(segments.error))
    }
    if (notes.error) {
      return Err(getSupabaseErrorMessage(notes.error))
    }
    if (purchases.error) {
      return Err(getSupabaseErrorMessage(purchases.error))
    }

    return Ok({
      ...customer.data,
      segments: segments.data,
      observations: notes.data,
      purchases: purchases.data,
      indicators: computeCustomerIndicators(purchases.data),
    })
  }
}
