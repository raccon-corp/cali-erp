import * as React from "react"

import type { InventoryCountDetail } from "@/modules/inventory-counts/schemas/inventory-count"
import { GetInventoryCountUseCase } from "@/modules/inventory-counts/use-cases/get-inventory-count"

export function useInventoryCount(countId?: string) {
  const getUseCase = React.useMemo(
    () => new GetInventoryCountUseCase(),
    [],
  )

  const [count, setCount] = React.useState<InventoryCountDetail | null>(null)
  const [loading, setLoading] = React.useState(Boolean(countId))
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const load = React.useCallback(async () => {
    if (!countId) {
      return
    }

    setLoading(true)
    setError(null)

    const result = await getUseCase.execute(countId)

    if (result.error) {
      setCount(null)
      setError(result.message)
      setLoading(false)
      return
    }

    setCount(result.data)
    setLoading(false)
  }, [getUseCase, countId])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  return { count, loading, error, reload }
}
