import * as React from "react"

import { GetCashFlowProjectionUseCase } from "@/modules/finance/use-cases/get-cash-flow-projection"
import { GetCashFlowSummaryUseCase } from "@/modules/finance/use-cases/get-cash-flow-summary"
import { ListFinancialTransactionsUseCase } from "@/modules/finance/use-cases/list-financial-transactions"
import { todayIso } from "@/modules/finance/lib/financial-status"
import type { CashFlowProjection } from "@/modules/finance/schemas/financial-transaction"
import type { CashFlowSummary } from "@/modules/finance/schemas/financial-transaction"
import type { FinancialTransaction } from "@/modules/finance/schemas/financial-transaction"

function firstOfMonth(): string {
  return `${todayIso().slice(0, 7)}-01`
}

export function useCashFlow() {
  const summaryUseCase = React.useMemo(() => new GetCashFlowSummaryUseCase(), [])
  const listUseCase = React.useMemo(
    () => new ListFinancialTransactionsUseCase(),
    [],
  )
  const projectionUseCase = React.useMemo(
    () => new GetCashFlowProjectionUseCase(),
    [],
  )

  const [periodStart, setPeriodStart] = React.useState<string>(firstOfMonth())
  const [periodEnd, setPeriodEnd] = React.useState<string>(todayIso())
  const [accountId, setAccountId] = React.useState<string | null>(null)
  const [categoryId, setCategoryId] = React.useState<string | null>(null)
  const [origin, setOrigin] = React.useState<string | null>(null)
  const [page, setPage] = React.useState(1)
  const pageSize = 20

  const [summary, setSummary] = React.useState<CashFlowSummary | null>(null)
  const [projection, setProjection] = React.useState<CashFlowProjection | null>(null)
  const [items, setItems] = React.useState<FinancialTransaction[]>([])
  const [total, setTotal] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const [summaryResult, listResult, projectionResult] = await Promise.all([
      summaryUseCase.execute({ startDate: periodStart, endDate: periodEnd }),
      listUseCase.execute({
        accountId,
        categoryId,
        origin,
        startDate: periodStart,
        endDate: periodEnd,
        page,
        pageSize,
      }),
      projectionUseCase.execute(),
    ])

    if (requestId !== requestIdRef.current) {
      return
    }

    if (summaryResult.error) {
      setError(summaryResult.message)
      setLoading(false)
      return
    }

    if (listResult.error) {
      setError(listResult.message)
      setLoading(false)
      return
    }

    setSummary(summaryResult.data)

    if (!projectionResult.error) {
      setProjection(projectionResult.data)
    }

    setItems(listResult.data.items)
    setTotal(listResult.data.total)
    setLoading(false)
  }, [
    summaryUseCase,
    listUseCase,
    projectionUseCase,
    periodStart,
    periodEnd,
    accountId,
    categoryId,
    origin,
    page,
    pageSize,
  ])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const setAccountIdAndReset = React.useCallback((value: string | null) => {
    setAccountId(value)
    setPage(1)
  }, [])

  const setCategoryIdAndReset = React.useCallback((value: string | null) => {
    setCategoryId(value)
    setPage(1)
  }, [])

  const setOriginAndReset = React.useCallback((value: string | null) => {
    setOrigin(value)
    setPage(1)
  }, [])

  const setPeriodStartAndReset = React.useCallback((value: string) => {
    setPeriodStart(value)
    setPage(1)
  }, [])

  const setPeriodEndAndReset = React.useCallback((value: string) => {
    setPeriodEnd(value)
    setPage(1)
  }, [])

  const setPageAndReset = React.useCallback((value: number) => {
    setPage(value)
  }, [])

  return {
    summary,
    projection,
    items,
    total,
    page,
    pageSize,
    loading,
    error,
    reload,
    periodStart,
    periodEnd,
    accountId,
    categoryId,
    origin,
    setPeriodStart: setPeriodStartAndReset,
    setPeriodEnd: setPeriodEndAndReset,
    setAccountId: setAccountIdAndReset,
    setCategoryId: setCategoryIdAndReset,
    setOrigin: setOriginAndReset,
    setPage: setPageAndReset,
  }
}
