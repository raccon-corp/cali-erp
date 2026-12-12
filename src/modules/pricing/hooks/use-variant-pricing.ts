import * as React from "react"

import { GetVariantPricingUseCase } from "@/modules/pricing/use-cases/get-variant-pricing"
import type { VariantPricing } from "@/modules/pricing/schemas/variant-pricing"

export function useVariantPricing(variantId: string | undefined) {
  const getVariantPricingUseCase = React.useMemo(
    () => new GetVariantPricingUseCase(),
    [],
  )

  const [variant, setVariant] = React.useState<VariantPricing | null>(null)
  const [loading, setLoading] = React.useState(Boolean(variantId))
  const [error, setError] = React.useState<string | null>(null)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    if (!variantId) {
      setLoading(false)
      return
    }

    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await getVariantPricingUseCase.execute(variantId)

    if (requestId !== requestIdRef.current) {
      return
    }

    if (result.error) {
      setVariant(null)
      setError(result.message)
      setLoading(false)
      return
    }

    setVariant(result.data)
    setLoading(false)
  }, [getVariantPricingUseCase, variantId])

  React.useEffect(() => {
    void load()
  }, [load])

  const reload = React.useCallback(() => {
    void load()
  }, [load])

  return { variant, loading, error, reload }
}
