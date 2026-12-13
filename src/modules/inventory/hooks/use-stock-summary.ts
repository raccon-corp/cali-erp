import * as React from "react"

import type { StockSummary } from "@/modules/inventory/schemas/stock-summary"
import { GetStockSummaryUseCase } from "@/modules/inventory/use-cases/get-stock-summary"

export function useStockSummary() {
  const getSummaryUseCase = React.useMemo(
    () => new GetStockSummaryUseCase(),
    [],
  )

  const [summary, setSummary] = React.useState<StockSummary | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const load = React.useCallback(async () => {
    setLoading(true)
    setError(null)

    const result = await getSummaryUseCase.execute()

    if (result.error) {
      setSummary(null)
      setError(result.message)
      setLoading(false)
      return
    }

    setSummary(result.data)
    setLoading(false)
  }, [getSummaryUseCase])

  React.useEffect(() => {
    void load()
  }, [load])

  return { summary, loading, error, reload: load }
}
