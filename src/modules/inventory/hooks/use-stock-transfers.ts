import * as React from "react"

import type { StockTransferFilters } from "@/modules/inventory/schemas/stock-filters"
import type { StockTransfer } from "@/modules/inventory/schemas/stock-transfer"
import { ListStockTransfersUseCase } from "@/modules/inventory/use-cases/list-stock-transfers"

const DEFAULT_FILTERS: StockTransferFilters = {
  locationId: null,
  status: null,
  page: 1,
  pageSize: 20,
}

export function useStockTransfers() {
  const listUseCase = React.useMemo(() => new ListStockTransfersUseCase(), [])

  const [filters, setFilters] =
    React.useState<StockTransferFilters>(DEFAULT_FILTERS)
  const [items, setItems] = React.useState<StockTransfer[]>([])
  const [total, setTotal] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const requestIdRef = React.useRef(0)

  const { locationId, status, page, pageSize } = filters

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await listUseCase.execute({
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
  }, [listUseCase, locationId, status, page, pageSize])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => {
    setReloadKey((key) => key + 1)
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
    setLocationId,
    setStatus,
    setPage,
  }
}
