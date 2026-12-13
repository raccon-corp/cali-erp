import * as React from "react"

import { useDebouncedValue } from "@/hooks/use-debounced-value"
import type { StockVariantSearchResult } from "@/modules/inventory/schemas/stock-variant"
import { SearchStockVariantsUseCase } from "@/modules/inventory/use-cases/search-stock-variants"

export function useVariantSearch(search: string, locationId: string | null) {
  const searchUseCase = React.useMemo(
    () => new SearchStockVariantsUseCase(),
    [],
  )

  const [results, setResults] = React.useState<StockVariantSearchResult[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const debouncedSearch = useDebouncedValue(search, 300)
  const requestIdRef = React.useRef(0)

  React.useEffect(() => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    searchUseCase.execute(debouncedSearch, locationId).then((result) => {
      if (requestId !== requestIdRef.current) {
        return
      }

      setLoading(false)

      if (result.error) {
        setResults([])
        setError(result.message)
        return
      }

      setResults(result.data)
    })
  }, [searchUseCase, debouncedSearch, locationId])

  return { results, loading, error }
}
