import * as React from "react"

import type { PurchaseOrderDetail } from "@/modules/purchases/schemas/purchase-order"
import { GetPurchaseOrderUseCase } from "@/modules/purchases/use-cases/get-purchase-order"

export function usePurchaseOrder(orderId?: string) {
  const getUseCase = React.useMemo(() => new GetPurchaseOrderUseCase(), [])

  const [order, setOrder] = React.useState<PurchaseOrderDetail | null>(null)
  const [loading, setLoading] = React.useState(Boolean(orderId))
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const load = React.useCallback(async () => {
    if (!orderId) {
      return
    }

    setLoading(true)
    setError(null)

    const result = await getUseCase.execute(orderId)

    if (result.error) {
      setOrder(null)
      setError(result.message)
      setLoading(false)
      return
    }

    setOrder(result.data)
    setLoading(false)
  }, [getUseCase, orderId])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  return { order, loading, error, reload }
}
