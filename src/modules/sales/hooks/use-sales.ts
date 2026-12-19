import * as React from "react"

import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { ListSalesUseCase } from "@/modules/sales/use-cases/list-sales"
import { GetSalesSummaryUseCase } from "@/modules/sales/use-cases/get-sales-summary"
import type { SaleListItem } from "@/modules/sales/schemas/sale"
import type { SalesSummary } from "@/modules/sales/use-cases/get-sales-summary"

export type SalesStatusFilter =
  | "all"
  | "confirmed"
  | "cancelled"
  | "returned"
  | "partially_returned"

export function useSales() {
  const listUseCase = React.useMemo(() => new ListSalesUseCase(), [])
  const summaryUseCase = React.useMemo(() => new GetSalesSummaryUseCase(), [])

  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState<SalesStatusFilter>("all")
  const [startDate, setStartDate] = React.useState("")
  const [endDate, setEndDate] = React.useState("")
  const [customerId, setCustomerId] = React.useState<string | null>(null)
  const [paymentMethodId, setPaymentMethodId] = React.useState<string | null>(null)
  const [page, setPage] = React.useState(1)

  const [items, setItems] = React.useState<SaleListItem[]>([])
  const [total, setTotal] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [summary, setSummary] = React.useState<SalesSummary>({
    revenue: 0,
    count: 0,
    averageTicket: 0,
    profit: 0,
  })
  const [reloadKey, setReloadKey] = React.useState(0)

  const requestIdRef = React.useRef(0)
  const debouncedSearch = useDebouncedValue(search, 300)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const [listResult, summaryResult] = await Promise.all([
      listUseCase.execute({
        search: debouncedSearch,
        status,
        startDate: startDate || null,
        endDate: endDate || null,
        customerId,
        paymentMethodId,
        page,
        pageSize: 20,
      }),
      summaryUseCase.execute({
        startDate: startDate || null,
        endDate: endDate || null,
      }),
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

    setItems(listResult.data.items)
    setTotal(listResult.data.total)

    if (!summaryResult.error) {
      setSummary(summaryResult.data)
    }

    setLoading(false)
  }, [
    listUseCase,
    summaryUseCase,
    debouncedSearch,
    status,
    startDate,
    endDate,
    customerId,
    paymentMethodId,
    page,
  ])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => setReloadKey((key) => key + 1), [])

  return {
    search,
    status,
    startDate,
    endDate,
    customerId,
    paymentMethodId,
    items,
    total,
    page,
    pageSize: 20,
    loading,
    error,
    summary,
    reload,
    setSearch,
    setStatus,
    setStartDate,
    setEndDate,
    setCustomerId,
    setPaymentMethodId,
    setPage,
  }
}
