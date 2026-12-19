import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { buildTurnoverReport } from "@/modules/reports/lib/reports-aggregate"
import { resolvePeriod } from "@/modules/reports/lib/period"
import { ReportsRepository } from "@/modules/reports/repositories/reports-repository"
import {
  reportFiltersSchema,
  type ReportFilters,
} from "@/modules/reports/schemas/report-filters"
import type { TurnoverReport } from "@/modules/reports/schemas/reports"

export class GetInventoryTurnoverReportUseCase {
  private readonly repository: ReportsRepository

  constructor(repository: ReportsRepository = new ReportsRepository()) {
    this.repository = repository
  }

  async execute(filters: ReportFilters): Promise<Result<TurnoverReport>> {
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

    const [items, variants] = await Promise.all([
      this.repository.listSaleItems(params),
      this.repository.listVariants(),
    ])

    const firstError = [items, variants].find((result) => result.error)

    if (firstError?.error) {
      return Err(getSupabaseErrorMessage(firstError.error))
    }

    return Ok(buildTurnoverReport(items.data, variants.data, range))
  }
}
