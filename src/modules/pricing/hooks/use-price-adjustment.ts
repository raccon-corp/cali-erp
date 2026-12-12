import * as React from "react"

import { ApplyPriceAdjustmentUseCase } from "@/modules/pricing/use-cases/apply-price-adjustment"
import { PreviewPriceAdjustmentUseCase } from "@/modules/pricing/use-cases/preview-price-adjustment"
import type {
  PriceAdjustmentInput,
  PriceAdjustmentPreview,
} from "@/modules/pricing/schemas/price-adjustment"

export function usePriceAdjustment() {
  const previewUseCase = React.useMemo(
    () => new PreviewPriceAdjustmentUseCase(),
    [],
  )
  const applyUseCase = React.useMemo(() => new ApplyPriceAdjustmentUseCase(), [])

  const [preview, setPreview] = React.useState<PriceAdjustmentPreview | null>(
    null,
  )
  const [previewing, setPreviewing] = React.useState(false)
  const [applying, setApplying] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const requestIdRef = React.useRef(0)

  const runPreview = React.useCallback(
    async (input: PriceAdjustmentInput) => {
      const requestId = ++requestIdRef.current
      setPreviewing(true)
      setError(null)

      const result = await previewUseCase.execute(input)

      if (requestId !== requestIdRef.current) {
        return result
      }

      setPreviewing(false)

      if (result.error) {
        setPreview(null)
        setError(result.message)
        return result
      }

      setPreview(result.data)
      return result
    },
    [previewUseCase],
  )

  const apply = React.useCallback(
    async (input: PriceAdjustmentInput) => {
      setApplying(true)
      setError(null)

      const result = await applyUseCase.execute(input)

      setApplying(false)

      if (result.error) {
        setError(result.message)
        return result
      }

      setPreview(null)
      return result
    },
    [applyUseCase],
  )

  const reset = React.useCallback(() => {
    setPreview(null)
    setError(null)
  }, [])

  return { preview, previewing, applying, error, runPreview, apply, reset }
}
