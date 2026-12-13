import * as React from "react"

import { useDebouncedValue } from "@/hooks/use-debounced-value"
import type { Result } from "@/lib/result"
import type { StockMovementFilters } from "@/modules/inventory/schemas/stock-filters"
import type { StockMovement } from "@/modules/inventory/schemas/stock-movement"
import { ListStockMovementsUseCase } from "@/modules/inventory/use-cases/list-stock-movements"
import { ReverseStockMovementUseCase } from "@/modules/inventory/use-cases/reverse-stock-movement"

const DEFAULT_FILTERS: StockMovementFilters = {
  search: "",
  locationId: null,
  type: null,
  origin: null,
  dateFrom: null,
  dateTo: null,
  variantId: null,
  page: 1,
  pageSize: 20,
}

export function useStockMovements() {
  const listUseCase = React.useMemo(() => new ListStockMovementsUseCase(), [])
  const reverseUseCase = React.useMemo(
    () => new ReverseStockMovementUseCase(),
    [],
  )

  const [filters, setFilters] =
    React.useState<StockMovementFilters>(DEFAULT_FILTERS)
  const [items, setItems] = React.useState<StockMovement[]>([])
  const [total, setTotal] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const requestIdRef = React.useRef(0)

  const debouncedSearch = useDebouncedValue(filters.search, 300)

  const { locationId, type, origin, dateFrom, dateTo, variantId, page, pageSize } =
    filters

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await listUseCase.execute({
      search: debouncedSearch,
      locationId,
      type,
      origin,
      dateFrom,
      dateTo,
      variantId,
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
    type,
    origin,
    dateFrom,
    dateTo,
    variantId,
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

  const setType = React.useCallback((type: string | null) => {
    setFilters((prev) => ({ ...prev, type, page: 1 }))
  }, [])

  const setOrigin = React.useCallback((origin: string | null) => {
    setFilters((prev) => ({ ...prev, origin, page: 1 }))
  }, [])

  const setDateFrom = React.useCallback((dateFrom: string | null) => {
    setFilters((prev) => ({ ...prev, dateFrom, page: 1 }))
  }, [])

  const setDateTo = React.useCallback((dateTo: string | null) => {
    setFilters((prev) => ({ ...prev, dateTo, page: 1 }))
  }, [])

  const setVariantId = React.useCallback((variantId: string | null) => {
    setFilters((prev) => ({ ...prev, variantId, page: 1 }))
  }, [])

  const setPage = React.useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }))
  }, [])

  const reverse = React.useCallback(
    async (movementId: string, reason: string): Promise<Result<{ movementId: string }>> => {
      const result = await reverseUseCase.execute({ movementId, reason })

      if (!result.error) {
        void load()
      }

      return result
    },
    [reverseUseCase, load],
  )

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
    setType,
    setOrigin,
    setDateFrom,
    setDateTo,
    setVariantId,
    setPage,
    reverse,
  }
}
