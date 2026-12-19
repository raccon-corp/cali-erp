import * as React from "react"

import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { ListCustomersUseCase } from "@/modules/customers/use-cases/list-customers"
import type {
  CustomerFilters,
  CustomerListItem,
} from "@/modules/customers/schemas/customer"

const DEFAULT_FILTERS: CustomerFilters = {
  search: "",
  type: "all",
  status: "all",
  page: 1,
  pageSize: 20,
}

export function useCustomers() {
  const listUseCase = React.useMemo(() => new ListCustomersUseCase(), [])

  const [filters, setFilters] = React.useState<CustomerFilters>(DEFAULT_FILTERS)
  const [items, setItems] = React.useState<CustomerListItem[]>([])
  const [total, setTotal] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const requestIdRef = React.useRef(0)
  const debouncedSearch = useDebouncedValue(filters.search, 300)

  const { type, status, page, pageSize } = filters

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await listUseCase.execute({
      search: debouncedSearch,
      type,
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
  }, [listUseCase, debouncedSearch, type, status, page, pageSize])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => setReloadKey((key) => key + 1), [])

  const setSearch = React.useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search, page: 1 }))
  }, [])

  const setType = React.useCallback((type: "all" | "person" | "company") => {
    setFilters((prev) => ({ ...prev, type, page: 1 }))
  }, [])

  const setStatus = React.useCallback((status: "all" | "active" | "inactive") => {
    setFilters((prev) => ({ ...prev, status, page: 1 }))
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
    setType,
    setStatus,
    setPage,
  }
}
