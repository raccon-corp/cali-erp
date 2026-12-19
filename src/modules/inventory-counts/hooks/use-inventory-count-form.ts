import * as React from "react"

import type { Result } from "@/lib/result"
import type { StockVariantSearchResult } from "@/modules/inventory/schemas/stock-variant"
import { CreateInventoryCountUseCase } from "@/modules/inventory-counts/use-cases/create-inventory-count"

type SubmitResult = { id: string; code: string }

export function useInventoryCountForm() {
  const createUseCase = React.useMemo(
    () => new CreateInventoryCountUseCase(),
    [],
  )

  const [type, setType] = React.useState<"full" | "partial">("full")
  const [locationId, setLocationId] = React.useState("")
  const [blindCount, setBlindCount] = React.useState(false)
  const [notes, setNotes] = React.useState("")
  const [selectedVariants, setSelectedVariants] = React.useState<
    StockVariantSearchResult[]
  >([])
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({})

  const addVariant = React.useCallback((variant: StockVariantSearchResult) => {
    setSelectedVariants((prev) => {
      if (prev.some((item) => item.variantId === variant.variantId)) {
        return prev
      }
      return [...prev, variant]
    })
  }, [])

  const removeVariant = React.useCallback((variantId: string) => {
    setSelectedVariants((prev) =>
      prev.filter((item) => item.variantId !== variantId),
    )
  }, [])

  const submit = React.useCallback(async (): Promise<Result<SubmitResult>> => {
    setFieldErrors({})
    setFormError(null)

    const errors: Record<string, string> = {}

    if (!locationId) {
      errors.locationId = "Informe o local de estoque."
    }
    if (type === "partial" && selectedVariants.length === 0) {
      errors.variants = "Selecione ao menos um produto para o inventário parcial."
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return { error: true, message: errors.locationId ?? errors.variants ?? "Dados inválidos." }
    }

    setSubmitting(true)

    const result = await createUseCase.execute({
      type,
      locationId,
      blindCount,
      notes: notes || null,
      variantIds:
        type === "partial"
          ? selectedVariants.map((variant) => variant.variantId)
          : undefined,
    })

    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return result
    }

    return { error: false, data: result.data }
  }, [createUseCase, type, locationId, blindCount, notes, selectedVariants])

  return {
    type,
    locationId,
    blindCount,
    notes,
    selectedVariants,
    submitting,
    formError,
    fieldErrors,
    setType,
    setLocationId,
    setBlindCount,
    setNotes,
    addVariant,
    removeVariant,
    submit,
  }
}
