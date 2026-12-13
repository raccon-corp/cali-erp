import * as React from "react"

import { parseDecimalInputStrict } from "@/lib/parse-decimal"
import type { Result } from "@/lib/result"
import type { StockLocation } from "@/modules/inventory/schemas/stock-location"
import type { StockVariantSearchResult } from "@/modules/inventory/schemas/stock-variant"
import { CreateStockTransferUseCase } from "@/modules/inventory/use-cases/create-stock-transfer"

export type TransferItemDraft = {
  clientId: string
  variant: StockVariantSearchResult | null
  quantity: string
}

export function useStockTransferForm(locations: StockLocation[]) {
  const createUseCase = React.useMemo(
    () => new CreateStockTransferUseCase(),
    [],
  )

  const [fromLocationId, setFromLocationId] = React.useState("")
  const [toLocationId, setToLocationId] = React.useState("")
  const [notes, setNotes] = React.useState("")
  const [items, setItems] = React.useState<TransferItemDraft[]>([])
  const [pickingFor, setPickingFor] = React.useState<string | null>(null)
  const [fieldError, setFieldError] = React.useState<string | null>(null)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  const activeLocations = locations.filter((location) => location.isActive)

  const reset = React.useCallback(() => {
    setFromLocationId("")
    setToLocationId("")
    setNotes("")
    setItems([])
    setPickingFor(null)
    setFieldError(null)
    setFormError(null)
  }, [])

  const addItem = React.useCallback(() => {
    const clientId = crypto.randomUUID()
    setItems((prev) => [...prev, { clientId, variant: null, quantity: "" }])
    setPickingFor(clientId)
  }, [])

  const removeItem = React.useCallback((clientId: string) => {
    setItems((prev) => prev.filter((item) => item.clientId !== clientId))
  }, [])

  const selectVariantFor = React.useCallback(
    (clientId: string, variant: StockVariantSearchResult) => {
      setItems((prev) =>
        prev.map((item) =>
          item.clientId === clientId ? { ...item, variant } : item,
        ),
      )
      setPickingFor(null)
    },
    [],
  )

  const setItemQuantity = React.useCallback(
    (clientId: string, quantity: string) => {
      setItems((prev) =>
        prev.map((item) =>
          item.clientId === clientId ? { ...item, quantity } : item,
        ),
      )
    },
    [],
  )

  const submit = React.useCallback(async (): Promise<
    Result<{ transferId: string }>
  > => {
    setFieldError(null)
    setFormError(null)

    if (!fromLocationId) {
      setFieldError("Informe o local de origem.")
      return { error: true, message: "Informe o local de origem." }
    }

    if (!toLocationId) {
      setFieldError("Informe o local de destino.")
      return { error: true, message: "Informe o local de destino." }
    }

    if (fromLocationId === toLocationId) {
      setFieldError("Origem e destino devem ser diferentes.")
      return { error: true, message: "Origem e destino devem ser diferentes." }
    }

    if (items.length === 0) {
      setFieldError("Informe ao menos um item.")
      return { error: true, message: "Informe ao menos um item." }
    }

    const transferItems: { variantId: string; quantity: number }[] = []

    for (const item of items) {
      if (!item.variant) {
        setFieldError("Selecione o produto de todos os itens.")
        return { error: true, message: "Selecione o produto de todos os itens." }
      }

      const parsedQuantity = parseDecimalInputStrict(item.quantity)

      if (parsedQuantity === null || parsedQuantity <= 0) {
        setFieldError("Informe uma quantidade válida para todos os itens.")
        return {
          error: true,
          message: "Informe uma quantidade válida para todos os itens.",
        }
      }

      transferItems.push({ variantId: item.variant.variantId, quantity: parsedQuantity })
    }

    setSubmitting(true)
    const result = await createUseCase.execute({
      fromLocationId,
      toLocationId,
      notes: notes.trim() || null,
      items: transferItems,
    })
    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return result
    }

    return result
  }, [fromLocationId, toLocationId, notes, items, createUseCase])

  return {
    activeLocations,
    fromLocationId,
    setFromLocationId,
    toLocationId,
    setToLocationId,
    notes,
    setNotes,
    items,
    addItem,
    removeItem,
    selectVariantFor,
    setItemQuantity,
    pickingFor,
    setPickingFor,
    fieldError,
    formError,
    submitting,
    submit,
    reset,
  }
}
