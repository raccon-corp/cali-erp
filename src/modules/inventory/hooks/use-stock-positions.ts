import * as React from "react"

import { useDebouncedValue } from "@/hooks/use-debounced-value"
import type {
  StockPosition,
} from "@/modules/inventory/schemas/stock-position"
import type {
  StockPositionFilters,
  StockPositionStatus,
} from "@/modules/inventory/schemas/stock-filters"
import { ListStockPositionsUseCase } from "@/modules/inventory/use-cases/list-stock-positions"

const DEFAULT_FILTERS: StockPositionFilters = {
  search: "",
  locationId: null,
  categoryId: null,
  status: "all",
  activeOnly: false,
  page: 1,
  pageSize: 20,
}

const BELOW_MINIMUM_FETCH_SIZE = 1000

export function useStockPositions() {
  const listUseCase = React.useMemo(() => new ListStockPositionsUseCase(), [])

  const [filters, setFilters] =
    React.useState<StockPositionFilters>(DEFAULT_FILTERS)
  const [items, setItems] = React.useState<StockPosition[]>([])
  const [total, setTotal] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const requestIdRef = React.useRef(0)

  const debouncedSearch = useDebouncedValue(filters.search, 300)

  const { locationId, categoryId, status, activeOnly, page, pageSize } = filters

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    if (status === "below_min") {
      const result = await listUseCase.execute({
        search: debouncedSearch,
        locationId,
        categoryId,
        status,
        activeOnly,
        page: 1,
        pageSize: BELOW_MINIMUM_FETCH_SIZE,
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

      const filtered = result.data.items.filter((item) => item.belowMinimum)
      const start = (page - 1) * pageSize

      setItems(filtered.slice(start, start + pageSize))
      setTotal(filtered.length)
      setLoading(false)
      return
    }

    const result = await listUseCase.execute({
      search: debouncedSearch,
      locationId,
      categoryId,
      status,
      activeOnly,
      page,
      pageSize,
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
  }, [
    listUseCase,
    debouncedSearch,
    locationId,
    categoryId,
    status,
    activeOnly,
    page,
    pageSize,
  ])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const setSearch = React.useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search, page: 1 }))
  }, [])

  const setLocationId = React.useCallback((locationId: string | null) => {
    setFilters((prev) => ({ ...prev, locationId, page: 1 }))
  }, [])

  const setCategoryId = React.useCallback((categoryId: string | null) => {
    setFilters((prev) => ({ ...prev, categoryId, page: 1 }))
  }, [])

  const setStatus = React.useCallback((status: StockPositionStatus) => {
    setFilters((prev) => ({ ...prev, status, page: 1 }))
  }, [])

  const setActiveOnly = React.useCallback((activeOnly: boolean) => {
    setFilters((prev) => ({ ...prev, activeOnly, page: 1 }))
  }, [])

  const setPage = React.useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }))
  }, [])

  return {
    filters,
    items,
    total,
    page,
    pageSize,
    loading,
    error,
    reload,
    setSearch,
    setLocationId,
    setCategoryId,
    setStatus,
    setActiveOnly,
    setPage,
  }
}

export type StockPositionsState = ReturnType<typeof useStockPositions>
