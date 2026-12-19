import * as React from "react"

import { ListPaymentMethodsUseCase } from "@/modules/settings/use-cases/list-payment-methods"
import type { PaymentMethod } from "@/modules/settings/schemas/payment-method"

export function usePaymentMethods() {
  const listUseCase = React.useMemo(() => new ListPaymentMethodsUseCase(), [])

  const [methods, setMethods] = React.useState<PaymentMethod[]>([])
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
      setMethods([])
      setError(result.message)
      setLoading(false)
      return
    }

    setMethods(result.data)
    setLoading(false)
  }, [listUseCase])

  React.useEffect(() => {
    void load()
  }, [load])

  const reload = React.useCallback(() => {
    void load()
  }, [load])

  return { methods, loading, error, reload }
}
