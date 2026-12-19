import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { buildDreReport } from "@/modules/reports/lib/reports-aggregate"
import { resolvePeriod } from "@/modules/reports/lib/period"
import { ReportsRepository } from "@/modules/reports/repositories/reports-repository"
import {
  dreSettingsSchema,
  reportFiltersSchema,
  type DreSettings,
  type ReportFilters,
} from "@/modules/reports/schemas/report-filters"
import type { DreReport } from "@/modules/reports/schemas/reports"

export class GetDreReportUseCase {
  private readonly repository: ReportsRepository

  constructor(repository: ReportsRepository = new ReportsRepository()) {
    this.repository = repository
  }

  async execute(
    filters: ReportFilters,
    settings: DreSettings,
  ): Promise<Result<DreReport>> {
    const parsedFilters = reportFiltersSchema.safeParse(filters)
    const parsedSettings = dreSettingsSchema.safeParse(settings)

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

    const [sales, returns, payments, transactions] = await Promise.all([
      this.repository.listSales(params),
      this.repository.listSaleReturns(params),
      this.repository.listSalePayments(params),
      this.repository.listExpenseTransactions(),
    ])

    const firstError = [sales, returns, payments, transactions].find(
      (result) => result.error,
    )

    if (firstError?.error) {
      return Err(getSupabaseErrorMessage(firstError.error))
    }

    return Ok(
      buildDreReport(
        sales.data,
        returns.data,
        payments.data,
        transactions.data,
        parsedSettings.data.basis,
        range,
      ),
    )
  }
}
