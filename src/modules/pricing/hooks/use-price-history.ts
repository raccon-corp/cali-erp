import * as React from "react"

import { ListPriceHistoryUseCase } from "@/modules/pricing/use-cases/list-price-history"
import type { PriceHistoryEntry } from "@/modules/pricing/schemas/price-history"

export function usePriceHistory(variantId: string | undefined) {
  const listPriceHistoryUseCase = React.useMemo(
    () => new ListPriceHistoryUseCase(),
    [],
  )

  const [entries, setEntries] = React.useState<PriceHistoryEntry[]>([])
  const [loading, setLoading] = React.useState(Boolean(variantId))
  const [error, setError] = React.useState<string | null>(null)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    if (!variantId) {
      setLoading(false)
      return
    }

    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await listPriceHistoryUseCase.execute(variantId)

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
  }, [listPriceHistoryUseCase, variantId])

  React.useEffect(() => {
    void load()
  }, [load])

  const reload = React.useCallback(() => {
    void load()
  }, [load])

  return { entries, loading, error, reload }
}
