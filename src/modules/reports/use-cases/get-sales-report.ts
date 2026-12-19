import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { buildSalesReport } from "@/modules/reports/lib/reports-aggregate"
import { resolvePeriod } from "@/modules/reports/lib/period"
import { ReportsRepository } from "@/modules/reports/repositories/reports-repository"
import {
  reportFiltersSchema,
  type ReportFilters,
} from "@/modules/reports/schemas/report-filters"
import type { SalesReport } from "@/modules/reports/schemas/reports"

export class GetSalesReportUseCase {
  private readonly repository: ReportsRepository

  constructor(repository: ReportsRepository = new ReportsRepository()) {
    this.repository = repository
  }

  async execute(filters: ReportFilters): Promise<Result<SalesReport>> {
    const parsed = reportFiltersSchema.safeParse(filters)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Filtros inválidos.")
    }

    const range = resolvePeriod(parsed.data)
    const params = {
      startDate: range.startDate,
      endDate: range.endDate,
      locationId: parsed.data.locationId,
    }

    const [sales, items, payments] = await Promise.all([
      this.repository.listSales(params),
      this.repository.listSaleItems(params),
      this.repository.listSalePayments(params),
    ])

    const firstError = [sales, items, payments].find((result) => result.error)

    if (firstError?.error) {
      return Err(getSupabaseErrorMessage(firstError.error))
    }

    return Ok(buildSalesReport(sales.data, items.data, payments.data, range))
  }
}
