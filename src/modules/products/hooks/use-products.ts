import * as React from "react"

import { ListProductsUseCase } from "@/modules/products/use-cases/list-products"
import type { ProductListItem } from "@/modules/products/schemas/product"
import type { ProductFilters } from "@/modules/products/schemas/product-filters"
import { useDebouncedValue } from "@/hooks/use-debounced-value"

const DEFAULT_FILTERS: ProductFilters = {
  search: "",
  categoryId: null,
  status: "all",
  belowMinimum: false,
  page: 1,
  pageSize: 20,
}

// Quando filtramos "abaixo do mínimo" em memória, buscamos um volume maior.
const BELOW_MINIMUM_FETCH_SIZE = 1000

export function useProducts() {
  const listProductsUseCase = React.useMemo(() => new ListProductsUseCase(), [])

  const [filters, setFilters] = React.useState<ProductFilters>(DEFAULT_FILTERS)
  const [items, setItems] = React.useState<ProductListItem[]>([])
  const [total, setTotal] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const requestIdRef = React.useRef(0)

  const debouncedSearch = useDebouncedValue(filters.search, 300)

  const { categoryId, status, belowMinimum, page, pageSize } = filters

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    if (belowMinimum) {
      const result = await listProductsUseCase.execute({
        search: debouncedSearch,
        categoryId,
        status,
        belowMinimum,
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

      const filtered = result.data.items.filter((item) => item.belowMinimum)
      const start = (page - 1) * pageSize

      setItems(filtered.slice(start, start + pageSize))
      setTotal(filtered.length)
      setLoading(false)
      return
    }

    const result = await listProductsUseCase.execute({
      search: debouncedSearch,
      categoryId,
      status,
      belowMinimum,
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
  }, [listProductsUseCase, debouncedSearch, categoryId, status, belowMinimum, page, pageSize])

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

  const setStatus = React.useCallback((status: "all" | "active" | "inactive") => {
    setFilters((prev) => ({ ...prev, status, page: 1 }))
  }, [])

  const setBelowMinimum = React.useCallback((belowMinimum: boolean) => {
    setFilters((prev) => ({ ...prev, belowMinimum, page: 1 }))
  }, [])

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
    setBelowMinimum,
    setPage,
  }
}
