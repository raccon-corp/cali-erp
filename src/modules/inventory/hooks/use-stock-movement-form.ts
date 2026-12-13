import * as React from "react"

import {
  formatCurrencyInput,
  parseDecimalInputStrict,
} from "@/lib/parse-decimal"
import type { Result } from "@/lib/result"
import type { StockLocation } from "@/modules/inventory/schemas/stock-location"
import type {
  ManualMovementType,
} from "@/modules/inventory/schemas/stock-movement"
import type { StockVariantSearchResult } from "@/modules/inventory/schemas/stock-variant"
import { RegisterStockMovementUseCase } from "@/modules/inventory/use-cases/register-stock-movement"

export type MovementDirection = "in" | "out"

const REQUIRES_REASON: ManualMovementType[] = [
  "loss",
  "damage",
  "return",
  "adjustment",
]

function directionValue(
  type: ManualMovementType,
  direction: MovementDirection,
): 1 | -1 {
  switch (type) {
    case "entry":
    case "return":
      return 1
    case "exit":
    case "loss":
    case "damage":
      return -1
    case "adjustment":
      return direction === "out" ? -1 : 1
  }
}

export function useStockMovementForm(locations: StockLocation[]) {
  const registerUseCase = React.useMemo(
    () => new RegisterStockMovementUseCase(),
    [],
  )

  const [locationId, setLocationId] = React.useState("")
  const [variant, setVariant] = React.useState<StockVariantSearchResult | null>(
    null,
  )
  const [type, setType] = React.useState<ManualMovementType>("entry")
  const [adjustmentDirection, setAdjustmentDirection] =
    React.useState<MovementDirection>("in")
  const [quantity, setQuantity] = React.useState("")
  const [unitCost, setUnitCost] = React.useState("")
  const [reason, setReason] = React.useState("")
  const [movementDate, setMovementDate] = React.useState("")
  const [fieldError, setFieldError] = React.useState<string | null>(null)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  const activeLocations = locations.filter((location) => location.isActive)
  const isInbound = directionValue(type, adjustmentDirection) === 1
  const unitCostEditable = isInbound

  const reset = React.useCallback(
    (initial?: { locationId?: string; variant?: StockVariantSearchResult }) => {
      setLocationId(initial?.locationId ?? "")
      setVariant(initial?.variant ?? null)
      setType("entry")
      setAdjustmentDirection("in")
      setQuantity("")
      setUnitCost(
        initial?.variant
          ? formatCurrencyInput(
              initial.variant.averageCost > 0
                ? initial.variant.averageCost
                : initial.variant.purchaseCost,
            )
          : "",
      )
      setReason("")
      setMovementDate("")
      setFieldError(null)
      setFormError(null)
    },
    [],
  )

  const selectVariant = React.useCallback(
    (selected: StockVariantSearchResult) => {
      setVariant(selected)
      setUnitCost(
        formatCurrencyInput(
          selected.averageCost > 0
            ? selected.averageCost
            : selected.purchaseCost,
        ),
      )
    },
    [],
  )

  const clearVariant = React.useCallback(() => {
    setVariant(null)
    setUnitCost("")
  }, [])

  const submit = React.useCallback(async (): Promise<
    Result<{ movementId: string }>
  > => {
    setFieldError(null)
    setFormError(null)

    if (!locationId) {
      setFieldError("Informe o local.")
      return { error: true, message: "Informe o local." }
    }

    if (!variant) {
      setFieldError("Selecione o produto.")
      return { error: true, message: "Selecione o produto." }
    }

    const parsedQuantity = parseDecimalInputStrict(quantity)

    if (parsedQuantity === null || parsedQuantity <= 0) {
      setFieldError("Informe uma quantidade válida.")
      return { error: true, message: "Informe uma quantidade válida." }
    }

    let unitCostNumber: number | undefined

    if (isInbound) {
      const parsedCost = parseDecimalInputStrict(unitCost)

      if (parsedCost === null || parsedCost < 0) {
        setFieldError("Informe um custo válido.")
        return { error: true, message: "Informe um custo válido." }
      }

      unitCostNumber = parsedCost
    }

    if (REQUIRES_REASON.includes(type) && !reason.trim()) {
      setFieldError("Informe o motivo desta movimentação.")
      return { error: true, message: "Informe o motivo desta movimentação." }
    }

    const input = {
      variantId: variant.variantId,
      locationId,
      type,
      direction: directionValue(type, adjustmentDirection),
      quantity: parsedQuantity,
      unitCost: unitCostNumber,
      reason: reason.trim() || null,
      movementDate: movementDate ? new Date(movementDate).toISOString() : undefined,
    }

    setSubmitting(true)
    const result = await registerUseCase.execute(input)
    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return result
    }

    return result
  }, [
    locationId,
    variant,
    type,
    adjustmentDirection,
    quantity,
    unitCost,
    reason,
    movementDate,
    isInbound,
    registerUseCase,
  ])

  return {
    activeLocations,
    locationId,
    setLocationId,
    variant,
    selectVariant,
    clearVariant,
    type,
    setType,
    adjustmentDirection,
    setAdjustmentDirection,
    isInbound,
    unitCostEditable,
    quantity,
    setQuantity,
    unitCost,
    setUnitCost,
    reason,
    setReason,
    movementDate,
    setMovementDate,
    fieldError,
    formError,
    submitting,
    submit,
    reset,
  }
}
