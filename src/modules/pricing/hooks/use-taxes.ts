import * as React from "react"

import { ListTaxesUseCase } from "@/modules/pricing/use-cases/list-taxes"
import type { Tax } from "@/modules/pricing/schemas/tax"

export function useTaxes() {
  const listTaxesUseCase = React.useMemo(() => new ListTaxesUseCase(), [])

  const [taxes, setTaxes] = React.useState<Tax[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await listTaxesUseCase.execute()

    if (requestId !== requestIdRef.current) {
      return
    }

    if (result.error) {
      setTaxes([])
      setError(result.message)
      setLoading(false)
      return
    }

    setTaxes(result.data)
    setLoading(false)
  }, [listTaxesUseCase])

  React.useEffect(() => {
    void load()
  }, [load])

  const reload = React.useCallback(() => {
    void load()
  }, [load])

  return { taxes, loading, error, reload }
}
