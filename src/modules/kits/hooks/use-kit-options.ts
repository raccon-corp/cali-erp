import * as React from "react"

import { KitsRepository } from "@/modules/kits/repositories/kits-repository"

export type KitOption = {
  id: string
  code: string
  name: string
  salePrice: number
}

export function useKitOptions() {
  const repository = React.useMemo(() => new KitsRepository(), [])

  const [kits, setKits] = React.useState<KitOption[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let cancelled = false

    void (async () => {
      setLoading(true)
      const { data, error } = await repository.listActive()

      if (cancelled) {
        return
      }

      if (!error) {
        setKits(data)
      }
      setLoading(false)
    })()

    return () => {
      cancelled = true
    }
  }, [repository])

  return { kits, loading }
}
