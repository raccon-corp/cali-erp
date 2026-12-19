import * as React from "react"

import { ListPayablesUseCase } from "@/modules/finance/use-cases/list-payables"
import { PayablesRepository } from "@/modules/finance/repositories/payables-repository"
import { addDaysIso, todayIso } from "@/modules/finance/lib/financial-status"
import type { PayableFilters } from "@/modules/finance/schemas/payable"
import type { PayableListItem } from "@/modules/finance/schemas/payable"
import { useDebouncedValue } from "@/hooks/use-debounced-value"

const DEFAULT_FILTERS: PayableFilters = {
  search: "",
  status: "all",
  supplierId: null,
  categoryId: null,
  dueStart: null,
  dueEnd: null,
  page: 1,
  pageSize: 20,
}

export type PayableKpis = {
  open: number
  dueIn7Days: number
  overdue: number
}

export function usePayables() {
  const listUseCase = React.useMemo(() => new ListPayablesUseCase(), [])
  const repository = React.useMemo(() => new PayablesRepository(), [])

  const [filters, setFilters] = React.useState<PayableFilters>(DEFAULT_FILTERS)
  const [items, setItems] = React.useState<PayableListItem[]>([])
  const [total, setTotal] = React.useState(0)
  const [kpis, setKpis] = React.useState<PayableKpis>({
    open: 0,
    dueIn7Days: 0,
    overdue: 0,
  })
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const requestIdRef = React.useRef(0)
  const debouncedSearch = useDebouncedValue(filters.search, 300)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const [listResult, openResult] = await Promise.all([
      listUseCase.execute({ ...filters, search: debouncedSearch }),
      repository.listOpenInstallments(),
    ])

    if (requestId !== requestIdRef.current) {
      return
    }

    if (listResult.error) {
      setItems([])
      setTotal(0)
      setError(listResult.message)
      setLoading(false)
      return
    }

    const today = todayIso()
    const in7 = addDaysIso(today, 7)

    let open = 0
    let dueIn7Days = 0
    let overdue = 0

    for (const item of openResult.error ? [] : openResult.data) {
      if (item.due_date < today) {
        overdue += item.remaining
      } else if (item.due_date <= in7) {
        dueIn7Days += item.remaining
      }
      open += item.remaining
    }

    setKpis({
      open: Math.round(open * 100) / 100,
      dueIn7Days: Math.round(dueIn7Days * 100) / 100,
      overdue: Math.round(overdue * 100) / 100,
    })
    setItems(listResult.data.items)
    setTotal(listResult.data.total)
    setLoading(false)
  }, [listUseCase, repository, filters, debouncedSearch])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const setSearch = React.useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search, page: 1 }))
  }, [])

  const setStatus = React.useCallback(
    (status: PayableFilters["status"]) => {
      setFilters((prev) => ({ ...prev, status, page: 1 }))
    },
    [],
  )

  const setSupplierId = React.useCallback((supplierId: string | null) => {
    setFilters((prev) => ({ ...prev, supplierId, page: 1 }))
  }, [])

  const setCategoryId = React.useCallback((categoryId: string | null) => {
    setFilters((prev) => ({ ...prev, categoryId, page: 1 }))
  }, [])

  const setDueStart = React.useCallback((dueStart: string | null) => {
    setFilters((prev) => ({ ...prev, dueStart, page: 1 }))
  }, [])

  const setDueEnd = React.useCallback((dueEnd: string | null) => {
    setFilters((prev) => ({ ...prev, dueEnd, page: 1 }))
  }, [])

  const setPage = React.useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }))
  }, [])

  return {
    filters,
    items,
    total,
    kpis,
    page: filters.page,
    pageSize: filters.pageSize,
    loading,
    error,
    reload,
    setSearch,
    setStatus,
    setSupplierId,
    setCategoryId,
    setDueStart,
    setDueEnd,
    setPage,
  }
}
