import * as React from "react"

import { useDebouncedValue } from "@/hooks/use-debounced-value"
import type { Supplier } from "@/modules/purchases/schemas/supplier"
import { ListSuppliersUseCase } from "@/modules/purchases/use-cases/list-suppliers"

export type SupplierListStatus = "all" | "active" | "inactive"

const DEFAULT_STATUS: SupplierListStatus = "all"
const PAGE_SIZE = 20

export function useSuppliers() {
  const listUseCase = React.useMemo(() => new ListSuppliersUseCase(), [])

  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState<SupplierListStatus>(DEFAULT_STATUS)
  const [page, setPage] = React.useState(1)
  const [items, setItems] = React.useState<Supplier[]>([])
  const [total, setTotal] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const debouncedSearch = useDebouncedValue(search, 300)
  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await listUseCase.execute({
      search: debouncedSearch,
      status,
      page,
      pageSize: PAGE_SIZE,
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
  }, [listUseCase, debouncedSearch, status, page])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  return {
    search,
    status,
    page,
    pageSize: PAGE_SIZE,
    items,
    total,
    loading,
    error,
    reload,
    setSearch: (value: string) => {
      setSearch(value)
      setPage(1)
    },
    setStatus: (value: SupplierListStatus) => {
      setStatus(value)
      setPage(1)
    },
    setPage,
  }
}
