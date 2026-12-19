import * as React from "react"

import type { PurchaseOrderSummary } from "@/modules/purchases/use-cases/get-purchase-order-summary"
import { GetPurchaseOrderSummaryUseCase } from "@/modules/purchases/use-cases/get-purchase-order-summary"

export function usePurchaseSummary(reloadKey: number) {
  const summaryUseCase = React.useMemo(
    () => new GetPurchaseOrderSummaryUseCase(),
    [],
  )

  const [summary, setSummary] = React.useState<PurchaseOrderSummary | null>(
    null,
  )

  React.useEffect(() => {
    let active = true

    summaryUseCase.execute().then((result) => {
      if (!active) {
        return
      }

      if (!result.error) {
        setSummary(result.data)
      }
    })

    return () => {
      active = false
    }
  }, [summaryUseCase, reloadKey])

  return { summary }
}
