import * as React from "react"

import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { ListVariantPricingUseCase } from "@/modules/pricing/use-cases/list-variant-pricing"
import type { VariantPricing } from "@/modules/pricing/schemas/variant-pricing"
import type { PricingFilters } from "@/modules/pricing/schemas/pricing-filters"

const DEFAULT_FILTERS: PricingFilters = {
  search: "",
  categoryId: null,
  status: "all",
  page: 1,
  pageSize: 20,
}

const BELOW_MINIMUM_FETCH_SIZE = 1000

export function useVariantPricingList() {
  const listVariantPricingUseCase = React.useMemo(
    () => new ListVariantPricingUseCase(),
    [],
  )

  const [filters, setFilters] = React.useState<PricingFilters>(DEFAULT_FILTERS)
  const [items, setItems] = React.useState<VariantPricing[]>([])
  const [total, setTotal] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const requestIdRef = React.useRef(0)

  const debouncedSearch = useDebouncedValue(filters.search, 300)

  const { categoryId, status, page, pageSize } = filters

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    if (status === "abaixo_minimo") {
      const result = await listVariantPricingUseCase.execute({
        search: debouncedSearch,
        categoryId,
        status,
        page: 1,
        pageSize: BELOW_MINIMUM_FETCH_SIZE,
      })

      if (requestId !== requestIdRef.current) {
        return
      }

      if (result.error) {
        setItems([])
        setTotal(0)
        setError(result.message)
        setLoading(false)
        return
      }

      const filtered = result.data.items.filter(
        (item) => item.status === "abaixo_minimo",
      )
      const start = (page - 1) * pageSize

      setItems(filtered.slice(start, start + pageSize))
      setTotal(filtered.length)
      setLoading(false)
      return
    }

    const result = await listVariantPricingUseCase.execute({
      search: debouncedSearch,
      categoryId,
      status,
      page,
      pageSize,
    })

    if (requestId !== requestIdRef.current) {
      return
    }

    if (result.error) {
      setItems([])
      setTotal(0)
      setError(result.message)
      setLoading(false)
      return
    }

    setItems(result.data.items)
    setTotal(result.data.total)
    setLoading(false)
  }, [listVariantPricingUseCase, debouncedSearch, categoryId, status, page, pageSize])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const setSearch = React.useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search, page: 1 }))
  }, [])

  const setCategoryId = React.useCallback((categoryId: string | null) => {
    setFilters((prev) => ({ ...prev, categoryId, page: 1 }))
  }, [])

  const setStatus = React.useCallback(
    (status: PricingFilters["status"]) => {
      setFilters((prev) => ({ ...prev, status, page: 1 }))
    },
    [],
  )

  const setPage = React.useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }))
  }, [])

  return {
    filters,
    items,
    total,
    page,
    pageSize,
    loading,
    error,
    reload,
    setSearch,
    setCategoryId,
    setStatus,
    setPage,
  }
}
