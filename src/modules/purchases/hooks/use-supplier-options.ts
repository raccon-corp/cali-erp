import * as React from "react"

import type { Supplier } from "@/modules/purchases/schemas/supplier"
import { ListSupplierOptionsUseCase } from "@/modules/purchases/use-cases/list-supplier-options"

export function useSupplierOptions() {
  const listUseCase = React.useMemo(
    () => new ListSupplierOptionsUseCase(),
    [],
  )

  const [suppliers, setSuppliers] = React.useState<Supplier[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let active = true

    listUseCase.execute().then((result) => {
      if (!active) {
        return
      }

      if (result.error) {
        setSuppliers([])
        setError(result.message)
        setLoading(false)
        return
      }

      setSuppliers(result.data)
      setLoading(false)
    })

    return () => {
      active = false
    }
  }, [listUseCase])

  return { suppliers, loading, error }
}
