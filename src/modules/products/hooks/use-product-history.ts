import * as React from "react"

import { GetProductHistoryUseCase } from "@/modules/products/use-cases/get-product-history"
import type { ProductHistoryEntry } from "@/modules/products/schemas/product-history"

export function useProductHistory(productId: string | undefined) {
  const getProductHistoryUseCase = React.useMemo(
    () => new GetProductHistoryUseCase(),
    [],
  )

  const [entries, setEntries] = React.useState<ProductHistoryEntry[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    if (!productId) {
      setLoading(false)
      return
    }

    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await getProductHistoryUseCase.execute(productId)

    if (requestId !== requestIdRef.current) {
      return
    }

    if (result.error) {
      setEntries([])
      setError(result.message)
      setLoading(false)
      return
    }

    setEntries(result.data)
    setLoading(false)
  }, [getProductHistoryUseCase, productId])

  React.useEffect(() => {
    void load()
  }, [load])

  const reload = React.useCallback(() => {
    void load()
  }, [load])

  return { entries, loading, error, reload }
}
