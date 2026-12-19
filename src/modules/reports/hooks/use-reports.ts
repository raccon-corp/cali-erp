import * as React from "react"

import {
  ReportsRepository,
  type LocationOption,
} from "@/modules/reports/repositories/reports-repository"
import type {
  AbcSettings,
  DreSettings,
  ReportFilters,
} from "@/modules/reports/schemas/report-filters"
import type {
  AbcReport,
  DreReport,
  NoMovementReport,
  ProfitabilityReport,
  SalesReport,
  TurnoverReport,
} from "@/modules/reports/schemas/reports"
import { GetAbcReportUseCase } from "@/modules/reports/use-cases/get-abc-report"
import { GetDreReportUseCase } from "@/modules/reports/use-cases/get-dre-report"
import { GetInventoryTurnoverReportUseCase } from "@/modules/reports/use-cases/get-inventory-turnover-report"
import { GetNoMovementReportUseCase } from "@/modules/reports/use-cases/get-no-movement-report"
import { GetProfitabilityReportUseCase } from "@/modules/reports/use-cases/get-profitability-report"
import { GetSalesReportUseCase } from "@/modules/reports/use-cases/get-sales-report"

export const REPORT_TABS = [
  "sales",
  "profitability",
  "abc",
  "turnover",
  "no-movement",
  "dre",
] as const

export type ReportTab = (typeof REPORT_TABS)[number]

export type ReportData =
  | { kind: "sales"; data: SalesReport }
  | { kind: "profitability"; data: ProfitabilityReport }
  | { kind: "abc"; data: AbcReport }
  | { kind: "turnover"; data: TurnoverReport }
  | { kind: "no-movement"; data: NoMovementReport }
  | { kind: "dre"; data: DreReport }

const DEFAULT_FILTERS: ReportFilters = {
  preset: "30d",
  startDate: null,
  endDate: null,
  locationId: null,
}

const DEFAULT_ABC: AbcSettings = { criteria: "revenue", limitA: 80, limitB: 95 }
const DEFAULT_DRE: DreSettings = { basis: "competence" }

export function isReportTab(value: string | null): ReportTab {
  if (value && (REPORT_TABS as readonly string[]).includes(value)) {
    return value as ReportTab
  }

  return "sales"
}

export function useReports(activeTab: ReportTab) {
  const useCases = React.useMemo(
    () => ({
      sales: new GetSalesReportUseCase(),
      profitability: new GetProfitabilityReportUseCase(),
      abc: new GetAbcReportUseCase(),
      turnover: new GetInventoryTurnoverReportUseCase(),
      noMovement: new GetNoMovementReportUseCase(),
      dre: new GetDreReportUseCase(),
    }),
    [],
  )

  const [filters, setFilters] = React.useState<ReportFilters>(DEFAULT_FILTERS)
  const [abcSettings, setAbcSettings] = React.useState<AbcSettings>(DEFAULT_ABC)
  const [dreSettings, setDreSettings] = React.useState<DreSettings>(DEFAULT_DRE)
  const [locations, setLocations] = React.useState<LocationOption[]>([])
  const [data, setData] = React.useState<ReportData | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    let next: ReportData | null = null
    let message: string | null = null

    switch (activeTab) {
      case "sales": {
        const result = await useCases.sales.execute(filters)
        if (result.error) {
          message = result.message
        } else {
          next = { kind: "sales", data: result.data }
        }
        break
      }
      case "profitability": {
        const result = await useCases.profitability.execute(filters)
        if (result.error) {
          message = result.message
        } else {
          next = { kind: "profitability", data: result.data }
        }
        break
      }
      case "abc": {
        const result = await useCases.abc.execute(filters, abcSettings)
        if (result.error) {
          message = result.message
        } else {
          next = { kind: "abc", data: result.data }
        }
        break
      }
      case "turnover": {
        const result = await useCases.turnover.execute(filters)
        if (result.error) {
          message = result.message
        } else {
          next = { kind: "turnover", data: result.data }
        }
        break
      }
      case "no-movement": {
        const result = await useCases.noMovement.execute(filters)
        if (result.error) {
          message = result.message
        } else {
          next = { kind: "no-movement", data: result.data }
        }
        break
      }
      case "dre": {
        const result = await useCases.dre.execute(filters, dreSettings)
        if (result.error) {
          message = result.message
        } else {
          next = { kind: "dre", data: result.data }
        }
        break
      }
    }

    if (requestId !== requestIdRef.current) {
      return
    }

    if (message) {
      setData(null)
      setError(message)
      setLoading(false)
      return
    }

    setData(next)
    setLoading(false)
  }, [activeTab, filters, abcSettings, dreSettings, useCases])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  React.useEffect(() => {
    void new ReportsRepository()
      .listLocations()
      .then((result) => {
        if (!result.error) {
          setLocations(result.data)
        }
      })
  }, [])

  const reload = React.useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const setPreset = React.useCallback((preset: ReportFilters["preset"]) => {
    setFilters((prev) => ({ ...prev, preset }))
  }, [])

  const setStartDate = React.useCallback((startDate: string | null) => {
    setFilters((prev) => ({ ...prev, startDate }))
  }, [])

  const setEndDate = React.useCallback((endDate: string | null) => {
    setFilters((prev) => ({ ...prev, endDate }))
  }, [])

  const setLocationId = React.useCallback((locationId: string | null) => {
    setFilters((prev) => ({ ...prev, locationId }))
  }, [])

  const setAbcCriteria = React.useCallback(
    (criteria: AbcSettings["criteria"]) => {
      setAbcSettings((prev) => ({ ...prev, criteria }))
    },
    [],
  )

  const setAbcLimitA = React.useCallback((limitA: number) => {
    setAbcSettings((prev) => ({ ...prev, limitA }))
  }, [])

  const setAbcLimitB = React.useCallback((limitB: number) => {
    setAbcSettings((prev) => ({ ...prev, limitB }))
  }, [])

  const setDreBasis = React.useCallback((basis: DreSettings["basis"]) => {
    setDreSettings((prev) => ({ ...prev, basis }))
  }, [])

  return {
    filters,
    locations,
    abcSettings,
    dreSettings,
    data,
    loading,
    error,
    reload,
    setPreset,
    setStartDate,
    setEndDate,
    setLocationId,
    setAbcCriteria,
    setAbcLimitA,
    setAbcLimitB,
    setDreBasis,
  }
}
