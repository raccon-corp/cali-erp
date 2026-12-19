import * as React from "react"

import { CustomersRepository } from "@/modules/customers/repositories/customers-repository"
import { SalesSupportRepository } from "@/modules/sales/repositories/sales-support-repository"

export type CustomerOption = { id: string; name: string }
export type PaymentMethodOption = { id: string; name: string }

export function useSalesOptions() {
  const customersRepo = React.useMemo(() => new CustomersRepository(), [])
  const supportRepo = React.useMemo(() => new SalesSupportRepository(), [])

  const [customers, setCustomers] = React.useState<CustomerOption[]>([])
  const [paymentMethods, setPaymentMethods] = React.useState<PaymentMethodOption[]>(
    [],
  )

  React.useEffect(() => {
    void (async () => {
      const [customerResult, methodsResult] = await Promise.all([
        customersRepo.search("", 200),
        supportRepo.listPaymentMethods(),
      ])

      if (!customerResult.error) {
        setCustomers(
          customerResult.data.map((customer) => ({
            id: customer.id,
            name: customer.name,
          })),
        )
      }

      if (!methodsResult.error) {
        setPaymentMethods(
          methodsResult.data.map((method) => ({
            id: method.id,
            name: method.name,
          })),
        )
      }
    })()
  }, [customersRepo, supportRepo])

  return { customers, paymentMethods }
}
