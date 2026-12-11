import * as React from "react"

import { GetProductUseCase } from "@/modules/products/use-cases/get-product"
import type { ProductDetail } from "@/modules/products/schemas/product"

export function useProduct(productId: string | undefined) {
  const getProductUseCase = React.useMemo(() => new GetProductUseCase(), [])

  const [product, setProduct] = React.useState<ProductDetail | null>(null)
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

    const result = await getProductUseCase.execute(productId)

    if (requestId !== requestIdRef.current) {
      return
    }

    if (result.error) {
      setProduct(null)
      setError(result.message)
      setLoading(false)
      return
    }

    setProduct(result.data)
    setLoading(false)
  }, [getProductUseCase, productId])

  React.useEffect(() => {
    void load()
  }, [load])

  const reload = React.useCallback(() => {
    void load()
  }, [load])

  return { product, loading, error, reload }
}
