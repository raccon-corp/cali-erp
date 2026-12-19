import * as React from "react"

import { SalesSupportRepository } from "@/modules/sales/repositories/sales-support-repository"

export function useAccounts() {
  const repository = React.useMemo(() => new SalesSupportRepository(), [])

  const [accounts, setAccounts] = React.useState<{ id: string; name: string }[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let cancelled = false

    void (async () => {
      setLoading(true)
      const { data, error } = await repository.listAccounts()

      if (cancelled) {
        return
      }

      if (!error) {
        setAccounts(data.map((account) => ({ id: account.id, name: account.name })))
      }
      setLoading(false)
    })()

    return () => {
      cancelled = true
    }
  }, [repository])

  return { accounts, loading }
}
