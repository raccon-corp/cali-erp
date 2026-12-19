import * as React from "react"

import type { PurchaseOrderListItem } from "@/modules/purchases/schemas/purchase-order"
import { ListPurchaseOrdersUseCase } from "@/modules/purchases/use-cases/list-purchase-orders"

export type PurchaseOrderStatusFilter =
  | "all"
  | "draft"
  | "ordered"
  | "partially_received"
  | "received"
  | "cancelled"

const PAGE_SIZE = 20

export function usePurchaseOrders() {
  const listUseCase = React.useMemo(() => new ListPurchaseOrdersUseCase(), [])

  const [status, setStatus] = React.useState<PurchaseOrderStatusFilter>("all")
  const [supplierId, setSupplierId] = React.useState<string | null>(null)
  const [fromDate, setFromDate] = React.useState<string | null>(null)
  const [toDate, setToDate] = React.useState<string | null>(null)
  const [page, setPage] = React.useState(1)
  const [items, setItems] = React.useState<PurchaseOrderListItem[]>([])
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
      supplierId,
      fromDate,
      toDate,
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
  }, [listUseCase, status, supplierId, fromDate, toDate, page])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const changeStatus = React.useCallback((value: PurchaseOrderStatusFilter) => {
    setStatus(value)
    setPage(1)
  }, [])

  const changeSupplier = React.useCallback((value: string | null) => {
    setSupplierId(value)
    setPage(1)
  }, [])

  const changeFromDate = React.useCallback((value: string | null) => {
    setFromDate(value)
    setPage(1)
  }, [])

  const changeToDate = React.useCallback((value: string | null) => {
    setToDate(value)
    setPage(1)
  }, [])

  return {
    status,
    supplierId,
    fromDate,
    toDate,
    page,
    pageSize: PAGE_SIZE,
    items,
    total,
    loading,
    error,
    reload,
    changeStatus,
    changeSupplier,
    changeFromDate,
    changeToDate,
    setPage,
  }
}
