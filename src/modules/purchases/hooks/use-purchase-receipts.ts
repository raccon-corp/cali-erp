import * as React from "react"

import type { PurchaseReceiptListItem } from "@/modules/purchases/schemas/purchase-receipt"
import { ListPurchaseReceiptsUseCase } from "@/modules/purchases/use-cases/list-purchase-receipts"

const PAGE_SIZE = 20

export function usePurchaseReceipts() {
  const listUseCase = React.useMemo(
    () => new ListPurchaseReceiptsUseCase(),
    [],
  )

  const [page, setPage] = React.useState(1)
  const [items, setItems] = React.useState<PurchaseReceiptListItem[]>([])
  const [total, setTotal] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await listUseCase.execute({ page, pageSize: PAGE_SIZE })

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
  }, [listUseCase, page])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  return {
    page,
    pageSize: PAGE_SIZE,
    items,
    total,
    loading,
    error,
    reload,
    setPage,
  }
}
