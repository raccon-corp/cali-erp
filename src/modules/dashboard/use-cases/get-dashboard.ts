import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import {
  aggregateVariants,
  computeAlerts,
  computeFinancialPosition,
  computeSeries,
  computeStockPosition,
  summarizeSales,
} from "@/modules/dashboard/lib/dashboard-data"
import { resolvePeriod, todayInput } from "@/modules/dashboard/lib/period"
import { DashboardRepository } from "@/modules/dashboard/repositories/dashboard-repository"
import type { DashboardData } from "@/modules/dashboard/schemas/dashboard"
import {
  dashboardFiltersSchema,
  type DashboardFilters,
} from "@/modules/dashboard/schemas/dashboard-filters"

export class GetDashboardUseCase {
  private readonly repository: DashboardRepository

  constructor(repository: DashboardRepository = new DashboardRepository()) {
    this.repository = repository
  }

  async execute(filters: DashboardFilters): Promise<Result<DashboardData>> {
    const parsed = dashboardFiltersSchema.safeParse(filters)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Filtros inválidos.")
    }

    const { locationId } = parsed.data
    const range = resolvePeriod(parsed.data)

    const [
      salesResult,
      accountsResult,
      transactionsResult,
      receivablesResult,
      payablesResult,
      variantsResult,
      stockValueResult,
      movementsResult,
    ] = await Promise.all([
      this.repository.listSales({
        startDate: range.startDate,
        endDate: range.endDate,
        locationId,
      }),
      this.repository.listAccounts(),
      this.repository.listTransactionAmounts(),
      this.repository.listReceivableInstallments(),
      this.repository.listPayableInstallments(),
      this.repository.listVariants(),
      this.repository.listStockTotalValue(locationId),
      this.repository.listMovementVariantIds({
        startDate: range.startDate,
        endDate: range.endDate,
        locationId,
      }),
    ])

    const results = [
      salesResult,
      accountsResult,
      transactionsResult,
      receivablesResult,
      payablesResult,
      variantsResult,
      stockValueResult,
      movementsResult,
    ]

    const firstError = results.find((result) => result.error)

    if (firstError?.error) {
      return Err(getSupabaseErrorMessage(firstError.error))
    }

    const today = todayInput()
    const variants = aggregateVariants(variantsResult.data)
    const movementIds =
      movementsResult.data === null ? null : new Set(movementsResult.data)

    const data: DashboardData = {
      period: { startDate: range.startDate, endDate: range.endDate },
      sales: summarizeSales(salesResult.data),
      financial: computeFinancialPosition(
        accountsResult.data,
        transactionsResult.data,
        receivablesResult.data,
        payablesResult.data,
        today,
      ),
      stock: computeStockPosition(stockValueResult.data, variants, movementIds),
      series: computeSeries(salesResult.data, range),
      alerts: computeAlerts(
        variants,
        payablesResult.data,
        receivablesResult.data,
        today,
      ),
    }

    return Ok(data)
  }
}
