import * as React from "react"

import { ListCategoriesUseCase } from "@/modules/products/use-cases/list-categories"
import type { Category } from "@/modules/products/schemas/category"

export function useCategories() {
  const listCategoriesUseCase = React.useMemo(
    () => new ListCategoriesUseCase(),
    [],
  )

  const [categories, setCategories] = React.useState<Category[]>([])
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

    setCategories(result.data)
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
