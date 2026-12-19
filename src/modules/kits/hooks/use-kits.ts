import * as React from "react"

import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { ListKitsUseCase } from "@/modules/kits/use-cases/list-kits"
import type { KitListItem } from "@/modules/kits/schemas/kit"

const DEFAULT_STATUS = "all" as const

export function useKits() {
  const listUseCase = React.useMemo(() => new ListKitsUseCase(), [])

  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState<"all" | "active" | "inactive">(
    DEFAULT_STATUS,
  )
  const [page, setPage] = React.useState(1)
  const [items, setItems] = React.useState<KitListItem[]>([])
  const [total, setTotal] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const requestIdRef = React.useRef(0)
  const debouncedSearch = useDebouncedValue(search, 300)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await listUseCase.execute({
      search: debouncedSearch,
      status,
      page,
      pageSize: 20,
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

  const reload = React.useCallback(() => setReloadKey((key) => key + 1), [])

  return {
    search,
    status,
    items,
    total,
    page,
    pageSize: 20,
    loading,
    error,
    reload,
    setSearch,
    setStatus,
    setPage,
  }
}
