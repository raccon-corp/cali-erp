import * as React from "react"

import { roundMoney } from "@/lib/money"
import { GetOpenCashSessionUseCase } from "@/modules/sales/use-cases/get-open-cash-session"
import { ListCashSessionsUseCase } from "@/modules/sales/use-cases/list-cash-sessions"
import { OpenCashSessionUseCase } from "@/modules/sales/use-cases/open-cash-session"
import { CloseCashSessionUseCase } from "@/modules/sales/use-cases/close-cash-session"
import { RegisterCashMovementUseCase } from "@/modules/sales/use-cases/register-cash-movement"
import type {
  CashSession,
  CashSessionDetail,
} from "@/modules/sales/schemas/cash-session"

const IMMEDIATE_KINDS = new Set(["cash", "pix", "debit"])

export type CashSummary = {
  salesByMethod: { name: string; amount: number }[]
  cashIn: number
  cashOut: number
  saleReturns: number
  expected: number
}

export function computeCashSummary(session: CashSessionDetail | null): CashSummary {
  if (!session) {
    return {
      salesByMethod: [],
      cashIn: 0,
      cashOut: 0,
      saleReturns: 0,
      expected: 0,
    }
  }

  const movements = session.movements
  const byMethod = new Map<string, number>()

  let immediateSales = 0
  let cashIn = 0
  let cashOut = 0
  let saleReturns = 0

  for (const movement of movements) {
    if (movement.type === "sale") {
      const name = movement.paymentMethodName ?? "Outros"
      byMethod.set(name, (byMethod.get(name) ?? 0) + movement.amount)

      if (
        movement.paymentMethodKind == null ||
        IMMEDIATE_KINDS.has(movement.paymentMethodKind)
      ) {
        immediateSales += movement.amount
      }
    } else if (movement.type === "cash_in") {
      cashIn += movement.amount
    } else if (movement.type === "cash_out") {
      cashOut += Math.abs(movement.amount)
    } else if (movement.type === "sale_return") {
      saleReturns += Math.abs(movement.amount)
    }
  }

  const expected = roundMoney(
    session.openingAmount + immediateSales + cashIn - cashOut - saleReturns,
  )

  return {
    salesByMethod: Array.from(byMethod.entries()).map(([name, amount]) => ({
      name,
      amount: roundMoney(amount),
    })),
    cashIn: roundMoney(cashIn),
    cashOut: roundMoney(cashOut),
    saleReturns: roundMoney(saleReturns),
    expected,
  }
}

export function useCashSession() {
  const getOpenUseCase = React.useMemo(() => new GetOpenCashSessionUseCase(), [])
  const listUseCase = React.useMemo(() => new ListCashSessionsUseCase(), [])
  const openUseCase = React.useMemo(() => new OpenCashSessionUseCase(), [])
  const closeUseCase = React.useMemo(() => new CloseCashSessionUseCase(), [])
  const movementUseCase = React.useMemo(() => new RegisterCashMovementUseCase(), [])

  const [session, setSession] = React.useState<CashSessionDetail | null>(null)
  const [history, setHistory] = React.useState<CashSession[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const load = React.useCallback(async () => {
    setLoading(true)
    setError(null)

    const [openResult, historyResult] = await Promise.all([
      getOpenUseCase.execute(),
      listUseCase.execute(),
    ])

    if (openResult.error) {
      setError(openResult.message)
      setLoading(false)
      return
    }

    setSession(openResult.data)

    if (!historyResult.error) {
      setHistory(historyResult.data)
    }

    setLoading(false)
  }, [getOpenUseCase, listUseCase])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => setReloadKey((key) => key + 1), [])

  const open = React.useCallback(
    async (input: { locationId: string | null; accountId: string | null; openingAmount: number }) => {
      const result = await openUseCase.execute(input)

      if (!result.error) {
        await load()
      }

      return result
    },
    [openUseCase, load],
  )

  const registerMovement = React.useCallback(
    async (input: {
      sessionId: string
      type: "cash_in" | "cash_out"
      amount: number
      description: string | null
    }) => {
      const result = await movementUseCase.execute(input)

      if (!result.error) {
        await load()
      }

      return result
    },
    [movementUseCase, load],
  )

  const close = React.useCallback(
    async (input: {
      sessionId: string
      closingAmount: number
      expectedAmount: number
      notes: string | null
      accountId: string | null
    }) => {
      const result = await closeUseCase.execute(input)

      if (!result.error) {
        await load()
      }

      return result
    },
    [closeUseCase, load],
  )

  return {
    session,
    history,
    loading,
    error,
    reload,
    open,
    registerMovement,
    close,
  }
}
