import * as React from "react"

import type { InventoryCountListItem } from "@/modules/inventory-counts/schemas/inventory-count"
import { ListInventoryCountsUseCase } from "@/modules/inventory-counts/use-cases/list-inventory-counts"

export type InventoryCountStatusFilter =
  | "all"
  | "draft"
  | "counting"
  | "review"
  | "approved"
  | "cancelled"

const PAGE_SIZE = 20

export function useInventoryCounts() {
  const listUseCase = React.useMemo(
    () => new ListInventoryCountsUseCase(),
    [],
  )

  const [status, setStatus] = React.useState<InventoryCountStatusFilter>("all")
  const [locationId, setLocationId] = React.useState<string | null>(null)
  const [page, setPage] = React.useState(1)
  const [items, setItems] = React.useState<InventoryCountListItem[]>([])
  const [total, setTotal] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await listUseCase.execute({
      status,
      locationId,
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
  }, [listUseCase, status, locationId, page])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const changeStatus = React.useCallback((value: InventoryCountStatusFilter) => {
    setStatus(value)
    setPage(1)
  }, [])

  const changeLocation = React.useCallback((value: string | null) => {
    setLocationId(value)
    setPage(1)
  }, [])

  return {
    status,
    locationId,
    page,
    pageSize: PAGE_SIZE,
    items,
    total,
    loading,
    error,
    reload,
    changeStatus,
    changeLocation,
    setPage,
  }
}
