import * as React from "react"

import { SimulatePaymentMethodsUseCase } from "@/modules/pricing/use-cases/simulate-payment-methods"
import type {
  PaymentSimulationInput,
  PaymentSimulationResult,
} from "@/modules/pricing/schemas/payment-simulation"

export function usePaymentSimulation() {
  const simulateUseCase = React.useMemo(
    () => new SimulatePaymentMethodsUseCase(),
    [],
  )

  const [results, setResults] = React.useState<PaymentSimulationResult[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const requestIdRef = React.useRef(0)

  const simulate = React.useCallback(
    async (input: PaymentSimulationInput) => {
      const requestId = ++requestIdRef.current
      setLoading(true)
      setError(null)

      const result = await simulateUseCase.execute(input)

      if (requestId !== requestIdRef.current) {
        return result
      }

      if (result.error) {
        setResults([])
        setError(result.message)
        setLoading(false)
        return result
      }

      setResults(result.data)
      setLoading(false)
      return result
    },
    [simulateUseCase],
  )

  const clear = React.useCallback(() => {
    setResults([])
    setError(null)
  }, [])

  return { results, loading, error, simulate, clear }
}
