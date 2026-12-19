import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { buildProfitabilityReport } from "@/modules/reports/lib/reports-aggregate"
import { resolvePeriod } from "@/modules/reports/lib/period"
import { ReportsRepository } from "@/modules/reports/repositories/reports-repository"
import {
  reportFiltersSchema,
  type ReportFilters,
} from "@/modules/reports/schemas/report-filters"
import type { ProfitabilityReport } from "@/modules/reports/schemas/reports"

export class GetProfitabilityReportUseCase {
  private readonly repository: ReportsRepository

  constructor(repository: ReportsRepository = new ReportsRepository()) {
    this.repository = repository
  }

  async execute(filters: ReportFilters): Promise<Result<ProfitabilityReport>> {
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

    const { data, error } = await this.repository.listSaleItems(params)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(buildProfitabilityReport(data))
  }
}
