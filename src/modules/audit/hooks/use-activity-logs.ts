import * as React from "react"

import { ListActivityLogsUseCase } from "@/modules/audit/use-cases/list-activity-logs"
import type { ActivityLog } from "@/modules/audit/schemas/activity-log"

const PAGE_SIZE = 20

export type ActivityLogFiltersInput = {
  module: string
  entity: string
  action: string
  description: string
  startDate: string
  endDate: string
}

const EMPTY_FILTERS: ActivityLogFiltersInput = {
  module: "",
  entity: "",
  action: "",
  description: "",
  startDate: "",
  endDate: "",
}

export function useActivityLogs() {
  const listUseCase = React.useMemo(() => new ListActivityLogsUseCase(), [])

  const [items, setItems] = React.useState<ActivityLog[]>([])
  const [total, setTotal] = React.useState(0)
  const [page, setPage] = React.useState(1)
  const [filters, setFilters] = React.useState<ActivityLogFiltersInput>(EMPTY_FILTERS)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await listUseCase.execute({
      ...filters,
      page,
      pageSize: PAGE_SIZE,
    })

    if (requestId !== requestIdRef.current) {
      return
    }

    if (result.error) {
      setItems([])
      setTotal(0)
      setError(result.message)
      setLoading(false)
      return
    }

    setItems(result.data.items)
    setTotal(result.data.total)
    setLoading(false)
  }, [listUseCase, filters, page])

  React.useEffect(() => {
    void load()
  }, [load])

  const reload = React.useCallback(() => {
    void load()
  }, [load])

  const setPageSafe = React.useCallback((next: number) => {
    setPage(Math.max(1, next))
  }, [])

  const setFiltersAndReset = React.useCallback(
    (next: ActivityLogFiltersInput) => {
      setFilters(next)
      setPage(1)
    },
    [],
  )

  return {
    items,
    total,
    page,
    pageSize: PAGE_SIZE,
    loading,
    error,
    filters,
    reload,
    setPage: setPageSafe,
    setFilters: setFiltersAndReset,
  }
}
