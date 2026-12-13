import * as React from "react"

import { useDebouncedValue } from "@/hooks/use-debounced-value"
import type { StockReservationFilters } from "@/modules/inventory/schemas/stock-filters"
import type { StockReservation } from "@/modules/inventory/schemas/stock-reservation"
import { ListStockReservationsUseCase } from "@/modules/inventory/use-cases/list-stock-reservations"

const DEFAULT_FILTERS: StockReservationFilters = {
  search: "",
  locationId: null,
  status: null,
  page: 1,
  pageSize: 20,
}

export function useStockReservations() {
  const listUseCase = React.useMemo(
    () => new ListStockReservationsUseCase(),
    [],
  )

  const [filters, setFilters] =
    React.useState<StockReservationFilters>(DEFAULT_FILTERS)
  const [items, setItems] = React.useState<StockReservation[]>([])
  const [total, setTotal] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const requestIdRef = React.useRef(0)

  const debouncedSearch = useDebouncedValue(filters.search, 300)

  const { locationId, status, page, pageSize } = filters

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await listUseCase.execute({
      search: debouncedSearch,
      locationId,
      status,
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
  }, [listUseCase, debouncedSearch, locationId, status, page, pageSize])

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

  const setStatus = React.useCallback((status: string | null) => {
    setFilters((prev) => ({ ...prev, status, page: 1 }))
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
    setStatus,
    setPage,
  }
}
