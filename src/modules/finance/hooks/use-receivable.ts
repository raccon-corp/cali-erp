import * as React from "react"

import { GetReceivableUseCase } from "@/modules/finance/use-cases/get-receivable"
import type { ReceivableDetail } from "@/modules/finance/schemas/receivable"

export function useReceivable(receivableId: string | undefined) {
  const getReceivableUseCase = React.useMemo(() => new GetReceivableUseCase(), [])

  const [receivable, setReceivable] = React.useState<ReceivableDetail | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    if (!receivableId) {
      setLoading(false)
      return
    }

    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await getReceivableUseCase.execute(receivableId)

    if (requestId !== requestIdRef.current) {
      return
    }

    if (result.error) {
      setReceivable(null)
      setError(result.message)
      setLoading(false)
      return
    }

    setReceivable(result.data)
    setLoading(false)
  }, [getReceivableUseCase, receivableId])

  React.useEffect(() => {
    void load()
  }, [load])

  const reload = React.useCallback(() => {
    void load()
  }, [load])

  return { receivable, loading, error, reload }
}
