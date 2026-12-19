import * as React from "react"

import { GetPayableUseCase } from "@/modules/finance/use-cases/get-payable"
import type { PayableDetail } from "@/modules/finance/schemas/payable"

export function usePayable(payableId: string | undefined) {
  const getPayableUseCase = React.useMemo(() => new GetPayableUseCase(), [])

  const [payable, setPayable] = React.useState<PayableDetail | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    if (!payableId) {
      setLoading(false)
      return
    }

    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await getPayableUseCase.execute(payableId)

    if (requestId !== requestIdRef.current) {
      return
    }

    if (result.error) {
      setPayable(null)
      setError(result.message)
      setLoading(false)
      return
    }

    setPayable(result.data)
    setLoading(false)
  }, [getPayableUseCase, payableId])

  React.useEffect(() => {
    void load()
  }, [load])

  const reload = React.useCallback(() => {
    void load()
  }, [load])

  return { payable, loading, error, reload }
}
