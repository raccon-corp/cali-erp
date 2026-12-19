import * as React from "react"

import { ListReceivablesUseCase } from "@/modules/finance/use-cases/list-receivables"
import { ListCardReceivablesUseCase } from "@/modules/finance/use-cases/list-card-receivables"
import { ReceivablesRepository } from "@/modules/finance/repositories/receivables-repository"
import { todayIso } from "@/modules/finance/lib/financial-status"
import type { ReceivableFilters } from "@/modules/finance/schemas/receivable"
import type { ReceivableListItem } from "@/modules/finance/schemas/receivable"
import type { CardReceivableListItem } from "@/modules/finance/schemas/receivable"
import { useDebouncedValue } from "@/hooks/use-debounced-value"

const DEFAULT_FILTERS: ReceivableFilters = {
  search: "",
  status: "all",
  customerId: null,
  categoryId: null,
  dueStart: null,
  dueEnd: null,
  page: 1,
  pageSize: 20,
}

export type ReceivableKpis = {
  open: number
  received: number
  overdue: number
}

export function useReceivables() {
  const listUseCase = React.useMemo(() => new ListReceivablesUseCase(), [])
  const listCardUseCase = React.useMemo(
    () => new ListCardReceivablesUseCase(),
    [],
  )
  const repository = React.useMemo(() => new ReceivablesRepository(), [])

  const [filters, setFilters] = React.useState<ReceivableFilters>(DEFAULT_FILTERS)
  const [items, setItems] = React.useState<ReceivableListItem[]>([])
  const [total, setTotal] = React.useState(0)
  const [kpis, setKpis] = React.useState<ReceivableKpis>({
    open: 0,
    received: 0,
    overdue: 0,
  })
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const [cardItems, setCardItems] = React.useState<CardReceivableListItem[]>([])
  const [cardTotal, setCardTotal] = React.useState(0)
  const [cardPage, setCardPage] = React.useState(1)
  const [cardLoading, setCardLoading] = React.useState(true)
  const [cardError, setCardError] = React.useState<string | null>(null)
  const [cardReloadKey, setCardReloadKey] = React.useState(0)

  const cardPageSize = 20

  const requestIdRef = React.useRef(0)
  const cardRequestIdRef = React.useRef(0)
  const debouncedSearch = useDebouncedValue(filters.search, 300)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const [listResult, openResult, receivedResult] = await Promise.all([
      listUseCase.execute({ ...filters, search: debouncedSearch }),
      repository.listOpenInstallments(),
      repository.totalReceived(),
    ])

    if (requestId !== requestIdRef.current) {
      return
    }

    if (listResult.error) {
      setItems([])
      setTotal(0)
      setError(listResult.message)
      setLoading(false)
      return
    }

    const today = todayIso()

    let open = 0
    let overdue = 0

    for (const item of openResult.error ? [] : openResult.data) {
      if (item.due_date < today) {
        overdue += item.remaining
      } else {
        open += item.remaining
      }
    }

    setKpis({
      open: Math.round(open * 100) / 100,
      received: Math.round((receivedResult.error ? 0 : receivedResult.data) * 100) / 100,
      overdue: Math.round(overdue * 100) / 100,
    })
    setItems(listResult.data.items)
    setTotal(listResult.data.total)
    setLoading(false)
  }, [listUseCase, repository, filters, debouncedSearch])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const loadCards = React.useCallback(async () => {
    const requestId = ++cardRequestIdRef.current
    setCardLoading(true)
    setCardError(null)

    const result = await listCardUseCase.execute({
      page: cardPage,
      pageSize: cardPageSize,
    })

    if (requestId !== cardRequestIdRef.current) {
      return
    }

    if (result.error) {
      setCardItems([])
      setCardTotal(0)
      setCardError(result.message)
      setCardLoading(false)
      return
    }

    setCardItems(result.data.items)
    setCardTotal(result.data.total)
    setCardLoading(false)
  }, [listCardUseCase, cardPage, cardPageSize])

  React.useEffect(() => {
    void loadCards()
  }, [loadCards, cardReloadKey])

  const reload = React.useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const reloadCards = React.useCallback(() => {
    setCardReloadKey((key) => key + 1)
  }, [])

  const setSearch = React.useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search, page: 1 }))
  }, [])

  const setStatus = React.useCallback((status: ReceivableFilters["status"]) => {
    setFilters((prev) => ({ ...prev, status, page: 1 }))
  }, [])

  const setCustomerId = React.useCallback((customerId: string | null) => {
    setFilters((prev) => ({ ...prev, customerId, page: 1 }))
  }, [])

  const setCategoryId = React.useCallback((categoryId: string | null) => {
    setFilters((prev) => ({ ...prev, categoryId, page: 1 }))
  }, [])

  const setDueStart = React.useCallback((dueStart: string | null) => {
    setFilters((prev) => ({ ...prev, dueStart, page: 1 }))
  }, [])

  const setDueEnd = React.useCallback((dueEnd: string | null) => {
    setFilters((prev) => ({ ...prev, dueEnd, page: 1 }))
  }, [])

  const setPage = React.useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }))
  }, [])

  return {
    filters,
    items,
    total,
    kpis,
    page: filters.page,
    pageSize: filters.pageSize,
    loading,
    error,
    reload,
    setSearch,
    setStatus,
    setCustomerId,
    setCategoryId,
    setDueStart,
    setDueEnd,
    setPage,
    cardItems,
    cardTotal,
    cardPage,
    cardPageSize,
    cardLoading,
    cardError,
    reloadCards,
    setCardPage,
  }
}
