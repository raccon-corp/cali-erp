import * as React from "react"

import { GetCustomerDetailUseCase } from "@/modules/customers/use-cases/get-customer-detail"
import type { CustomerDetail } from "@/modules/customers/schemas/customer"

export function useCustomerDetail(customerId: string | undefined) {
  const getUseCase = React.useMemo(() => new GetCustomerDetailUseCase(), [])

  const [customer, setCustomer] = React.useState<CustomerDetail | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const load = React.useCallback(async () => {
    if (!customerId) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    const result = await getUseCase.execute(customerId)

    if (result.error) {
      setCustomer(null)
      setError(result.message)
      setLoading(false)
      return
    }

    setCustomer(result.data)
    setLoading(false)
  }, [getUseCase, customerId])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => setReloadKey((key) => key + 1), [])

  return { customer, loading, error, reload }
}
