import * as React from "react"

import { GetKitUseCase } from "@/modules/kits/use-cases/get-kit"
import type { KitDetail } from "@/modules/kits/schemas/kit"

export function useKitDetail(kitId: string | undefined) {
  const getUseCase = React.useMemo(() => new GetKitUseCase(), [])

  const [kit, setKit] = React.useState<KitDetail | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const load = React.useCallback(async () => {
    if (!kitId) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    const result = await getUseCase.execute(kitId)

    if (result.error) {
      setKit(null)
      setError(result.message)
      setLoading(false)
      return
    }

    setKit(result.data)
    setLoading(false)
  }, [getUseCase, kitId])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => setReloadKey((key) => key + 1), [])

  return { kit, loading, error, reload }
}
