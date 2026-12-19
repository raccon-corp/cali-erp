import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney } from "@/lib/money"
import { SalesRepository } from "@/modules/sales/repositories/sales-repository"

export type SalesSummary = {
  revenue: number
  count: number
  averageTicket: number
  profit: number
}

export class GetSalesSummaryUseCase {
  private readonly repository: SalesRepository

  constructor(repository: SalesRepository = new SalesRepository()) {
    this.repository = repository
  }

  async execute(params: {
    startDate: string | null
    endDate: string | null
  }): Promise<Result<SalesSummary>> {
    const { data, error } = await this.repository.summary(params)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({
      revenue: roundMoney(data.revenue),
      count: data.count,
      averageTicket: data.count > 0 ? roundMoney(data.revenue / data.count) : 0,
      profit: roundMoney(data.profit),
    })
  }
}
