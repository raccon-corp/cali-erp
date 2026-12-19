import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { CustomersRepository } from "@/modules/customers/repositories/customers-repository"
import type {
  CustomerFilters,
  CustomerListItem,
} from "@/modules/customers/schemas/customer"

export type ListCustomersOutput = {
  items: CustomerListItem[]
  total: number
}

export class ListCustomersUseCase {
  private readonly repository: CustomersRepository

  constructor(repository: CustomersRepository = new CustomersRepository()) {
    this.repository = repository
  }

  async execute(filters: CustomerFilters): Promise<Result<ListCustomersOutput>> {
    const { data, total, error } = await this.repository.list({
      search: filters.search,
      type: filters.type,
      status: filters.status,
      page: filters.page,
      pageSize: filters.pageSize,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total })
  }
}
