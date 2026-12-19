import * as React from "react"

import {
  DashboardRepository,
  type LocationOption,
} from "@/modules/dashboard/repositories/dashboard-repository"
import type { DashboardData } from "@/modules/dashboard/schemas/dashboard"
import type { DashboardFilters } from "@/modules/dashboard/schemas/dashboard-filters"
import { GetDashboardUseCase } from "@/modules/dashboard/use-cases/get-dashboard"

const DEFAULT_FILTERS: DashboardFilters = {
  preset: "30d",
  startDate: null,
  endDate: null,
  locationId: null,
}

export function useDashboard() {
  const getDashboardUseCase = React.useMemo(() => new GetDashboardUseCase(), [])

  const [filters, setFilters] = React.useState<DashboardFilters>(DEFAULT_FILTERS)
  const [data, setData] = React.useState<DashboardData | null>(null)
  const [locations, setLocations] = React.useState<LocationOption[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await getDashboardUseCase.execute(filters)

    if (requestId !== requestIdRef.current) {
      return
    }

    if (result.error) {
      setData(null)
      setError(result.message)
      setLoading(false)
      return
    }

    setData(result.data)
    setLoading(false)
  }, [getDashboardUseCase, filters])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  React.useEffect(() => {
    void new DashboardRepository()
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

  const setPreset = React.useCallback(
    (preset: DashboardFilters["preset"]) => {
      setFilters((prev) => ({ ...prev, preset }))
    },
    [],
  )

  const setStartDate = React.useCallback((startDate: string | null) => {
    setFilters((prev) => ({ ...prev, startDate }))
  }, [])

  const setEndDate = React.useCallback((endDate: string | null) => {
    setFilters((prev) => ({ ...prev, endDate }))
  }, [])

  const setLocationId = React.useCallback((locationId: string | null) => {
    setFilters((prev) => ({ ...prev, locationId }))
  }, [])

  return {
    filters,
    data,
    locations,
    loading,
    error,
    reload,
    setPreset,
    setStartDate,
    setEndDate,
    setLocationId,
  }
}
