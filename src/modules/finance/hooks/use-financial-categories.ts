import * as React from "react"

import { ListFinancialCategoriesUseCase } from "@/modules/finance/use-cases/list-financial-categories"
import type { FinancialCategory } from "@/modules/finance/schemas/financial-category"

export function useFinancialCategories() {
  const listCategoriesUseCase = React.useMemo(
    () => new ListFinancialCategoriesUseCase(),
    [],
  )

  const [categories, setCategories] = React.useState<FinancialCategory[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await listCategoriesUseCase.execute()

    if (requestId !== requestIdRef.current) {
      return
    }

    if (result.error) {
      setCategories([])
      setError(result.message)
      setLoading(false)
      return
    }

    setCategories(result.data.items)
    setLoading(false)
  }, [listCategoriesUseCase])

  React.useEffect(() => {
    void load()
  }, [load])

  const reload = React.useCallback(() => {
    void load()
  }, [load])

  return { categories, loading, error, reload }
}
