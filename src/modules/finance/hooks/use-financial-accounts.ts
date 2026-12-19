import * as React from "react"

import { ListFinancialAccountsUseCase } from "@/modules/finance/use-cases/list-financial-accounts"
import type { FinancialAccount } from "@/modules/finance/schemas/financial-account"

export function useFinancialAccounts(includeInactive = false) {
  const listAccountsUseCase = React.useMemo(
    () => new ListFinancialAccountsUseCase(),
    [],
  )

  const [accounts, setAccounts] = React.useState<FinancialAccount[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await listAccountsUseCase.execute(includeInactive)

    if (requestId !== requestIdRef.current) {
      return
    }

    if (result.error) {
      setAccounts([])
      setError(result.message)
      setLoading(false)
      return
    }

    setAccounts(result.data.items)
    setLoading(false)
  }, [listAccountsUseCase, includeInactive])

  React.useEffect(() => {
    void load()
  }, [load])

  const reload = React.useCallback(() => {
    void load()
  }, [load])

  return { accounts, loading, error, reload }
}
