import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { buildAbcReport } from "@/modules/reports/lib/reports-aggregate"
import { resolvePeriod } from "@/modules/reports/lib/period"
import { ReportsRepository } from "@/modules/reports/repositories/reports-repository"
import {
  abcSettingsSchema,
  reportFiltersSchema,
  type AbcSettings,
  type ReportFilters,
} from "@/modules/reports/schemas/report-filters"
import type { AbcReport } from "@/modules/reports/schemas/reports"

export class GetAbcReportUseCase {
  private readonly repository: ReportsRepository

  constructor(repository: ReportsRepository = new ReportsRepository()) {
    this.repository = repository
  }

  async execute(
    filters: ReportFilters,
    settings: AbcSettings,
  ): Promise<Result<AbcReport>> {
    const parsedFilters = reportFiltersSchema.safeParse(filters)
    const parsedSettings = abcSettingsSchema.safeParse(settings)

    if (!parsedFilters.success) {
      return Err(parsedFilters.error.issues[0]?.message ?? "Filtros inválidos.")
    }
    if (!parsedSettings.success) {
      return Err(parsedSettings.error.issues[0]?.message ?? "Configurações inválidas.")
    }

    const range = resolvePeriod(parsedFilters.data)
    const params = {
      startDate: range.startDate,
      endDate: range.endDate,
      locationId: parsedFilters.data.locationId,
    }

    const { data, error } = await this.repository.listSaleItems(params)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(
      buildAbcReport(
        data,
        parsedSettings.data.criteria,
        parsedSettings.data.limitA,
        parsedSettings.data.limitB,
      ),
    )
  }
}
