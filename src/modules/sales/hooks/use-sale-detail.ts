import * as React from "react"

import { GetSaleDetailUseCase } from "@/modules/sales/use-cases/get-sale-detail"
import type { SaleDetail } from "@/modules/sales/schemas/sale"

export function useSaleDetail(saleId: string | undefined) {
  const getUseCase = React.useMemo(() => new GetSaleDetailUseCase(), [])

  const [sale, setSale] = React.useState<SaleDetail | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const load = React.useCallback(async () => {
    if (!saleId) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    const result = await getUseCase.execute(saleId)

    if (result.error) {
      setSale(null)
      setError(result.message)
      setLoading(false)
      return
    }

    setSale(result.data)
    setLoading(false)
  }, [getUseCase, saleId])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => setReloadKey((key) => key + 1), [])

  return { sale, loading, error, reload }
}
