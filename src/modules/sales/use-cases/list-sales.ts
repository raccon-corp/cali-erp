import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { SalesRepository } from "@/modules/sales/repositories/sales-repository"
import type { SaleListItem } from "@/modules/sales/schemas/sale"

export type ListSalesParams = {
  search: string
  status: "all" | "confirmed" | "cancelled" | "returned" | "partially_returned"
  startDate: string | null
  endDate: string | null
  customerId: string | null
  paymentMethodId: string | null
  page: number
  pageSize: number
}

export type ListSalesOutput = {
  items: SaleListItem[]
  total: number
}

export class ListSalesUseCase {
  private readonly repository: SalesRepository

  constructor(repository: SalesRepository = new SalesRepository()) {
    this.repository = repository
  }

  async execute(params: ListSalesParams): Promise<Result<ListSalesOutput>> {
    const { data, total, error } = await this.repository.list(params)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total })
  }
}
