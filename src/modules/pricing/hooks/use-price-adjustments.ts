import * as React from "react"

import { ListPriceAdjustmentItemsUseCase } from "@/modules/pricing/use-cases/list-price-adjustment-items"
import { ListPriceAdjustmentsUseCase } from "@/modules/pricing/use-cases/list-price-adjustments"
import type {
  PriceAdjustmentItem,
  PriceAdjustmentListItem,
} from "@/modules/pricing/schemas/price-history"

export function usePriceAdjustments() {
  const listUseCase = React.useMemo(() => new ListPriceAdjustmentsUseCase(), [])
  const itemsUseCase = React.useMemo(
    () => new ListPriceAdjustmentItemsUseCase(),
    [],
  )

  const [adjustments, setAdjustments] = React.useState<PriceAdjustmentListItem[]>(
    [],
  )
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await listUseCase.execute()

    if (requestId !== requestIdRef.current) {
      return
    }

    if (result.error) {
      setAdjustments([])
      setError(result.message)
      setLoading(false)
      return
    }

    setAdjustments(result.data)
    setLoading(false)
  }, [listUseCase])

  React.useEffect(() => {
    void load()
  }, [load])

  const loadItems = React.useCallback(
    async (adjustmentId: string): Promise<PriceAdjustmentItem[]> => {
      const result = await itemsUseCase.execute(adjustmentId)

      if (result.error) {
        return []
      }

      return result.data
    },
    [itemsUseCase],
  )

  const reload = React.useCallback(() => {
    void load()
  }, [load])

  return { adjustments, loading, error, loadItems, reload }
}
