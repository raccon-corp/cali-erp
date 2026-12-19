import * as React from "react"

import { CustomersRepository } from "@/modules/customers/repositories/customers-repository"
import { ListSuppliersUseCase } from "@/modules/products/use-cases/list-suppliers"

export type LookupOption = {
  id: string
  name: string
}

/**
 * Carrega fornecedores e clientes ativos para uso em selects dos formulários
 * de contas a pagar e a receber. Leitura somente (módulos externos).
 */
export function useFinanceLookups() {
  const listSuppliersUseCase = React.useMemo(
    () => new ListSuppliersUseCase(),
    [],
  )
  const customersRepository = React.useMemo(
    () => new CustomersRepository(),
    [],
  )

  const [suppliers, setSuppliers] = React.useState<LookupOption[]>([])
  const [customers, setCustomers] = React.useState<LookupOption[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let active = true

    const load = async () => {
      const [suppliersResult, customersResult] = await Promise.all([
        listSuppliersUseCase.execute(),
        customersRepository.list({
          search: "",
          type: "all",
          status: "active",
          page: 1,
          pageSize: 1000,
        }),
      ])

      if (!active) {
        return
      }

      if (!suppliersResult.error) {
        setSuppliers(
          suppliersResult.data.map((supplier) => ({
            id: supplier.id,
            name: supplier.tradeName ?? supplier.legalName,
          })),
        )
      }

      if (!customersResult.error) {
        setCustomers(
          customersResult.data.map((customer) => ({
            id: customer.id,
            name: customer.tradeName ?? customer.name,
          })),
        )
      }

      setLoading(false)
    }

    void load()

    return () => {
      active = false
    }
  }, [listSuppliersUseCase, customersRepository])

  return { suppliers, customers, loading }
}
