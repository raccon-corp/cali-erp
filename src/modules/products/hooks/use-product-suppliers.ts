import * as React from "react"

import type { Result } from "@/lib/result"
import { LinkProductSupplierUseCase } from "@/modules/products/use-cases/link-product-supplier"
import { ListProductSuppliersUseCase } from "@/modules/products/use-cases/list-product-suppliers"
import { ListSuppliersUseCase } from "@/modules/products/use-cases/list-suppliers"
import { SetPreferredProductSupplierUseCase } from "@/modules/products/use-cases/set-preferred-supplier"
import { UnlinkProductSupplierUseCase } from "@/modules/products/use-cases/unlink-product-supplier"
import type {
  LinkSupplierInput,
  ProductSupplierLink,
  Supplier,
} from "@/modules/products/schemas/product-supplier"

export function useProductSuppliers(productId: string | undefined) {
  const listProductSuppliersUseCase = React.useMemo(
    () => new ListProductSuppliersUseCase(),
    [],
  )
  const listSuppliersUseCase = React.useMemo(() => new ListSuppliersUseCase(), [])
  const linkUseCase = React.useMemo(() => new LinkProductSupplierUseCase(), [])
  const unlinkUseCase = React.useMemo(() => new UnlinkProductSupplierUseCase(), [])
  const setPreferredUseCase = React.useMemo(
    () => new SetPreferredProductSupplierUseCase(),
    [],
  )

  const [links, setLinks] = React.useState<ProductSupplierLink[]>([])
  const [suppliers, setSuppliers] = React.useState<Supplier[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    if (!productId) {
      setLoading(false)
      return
    }

    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const [linksResult, suppliersResult] = await Promise.all([
      listProductSuppliersUseCase.execute(productId),
      listSuppliersUseCase.execute(),
    ])

    if (requestId !== requestIdRef.current) {
      return
    }

    if (linksResult.error) {
      setLinks([])
      setSuppliers([])
      setError(linksResult.message)
      setLoading(false)
      return
    }

    if (suppliersResult.error) {
      setLinks([])
      setSuppliers([])
      setError(suppliersResult.message)
      setLoading(false)
      return
    }

    setLinks(linksResult.data)
    setSuppliers(suppliersResult.data)
    setLoading(false)
  }, [listProductSuppliersUseCase, listSuppliersUseCase, productId])

  React.useEffect(() => {
    void load()
  }, [load])

  const reload = React.useCallback(() => {
    void load()
  }, [load])

  const link = React.useCallback(
    async (input: LinkSupplierInput): Promise<Result<ProductSupplierLink>> => {
      const result = await linkUseCase.execute(input)

      if (!result.error) {
        setLinks((prev) => {
          if (result.data.isPreferred) {
            return [
              ...prev.map((linkItem) => ({ ...linkItem, isPreferred: false })),
              result.data,
            ]
          }
          return [...prev, result.data]
        })
      }

      return result
    },
    [linkUseCase],
  )

  const unlink = React.useCallback(
    async (id: string): Promise<Result<void>> => {
      const result = await unlinkUseCase.execute(id)

      if (!result.error) {
        setLinks((prev) => prev.filter((linkItem) => linkItem.id !== id))
      }

      return result
    },
    [unlinkUseCase],
  )

  const setPreferred = React.useCallback(
    async (id: string): Promise<Result<void>> => {
      const result = await setPreferredUseCase.execute(id)

      if (!result.error) {
        setLinks((prev) =>
          prev.map((linkItem) => ({
            ...linkItem,
            isPreferred: linkItem.id === id,
          })),
        )
      }

      return result
    },
    [setPreferredUseCase],
  )

  return { links, suppliers, loading, error, link, unlink, setPreferred, reload }
}
