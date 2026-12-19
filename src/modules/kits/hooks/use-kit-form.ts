import * as React from "react"

import { formatDecimalInput, parseDecimalInput } from "@/lib/parse-decimal"
import { roundMoney } from "@/lib/money"
import { GetKitUseCase } from "@/modules/kits/use-cases/get-kit"
import { CreateKitUseCase } from "@/modules/kits/use-cases/create-kit"
import { UpdateKitUseCase } from "@/modules/kits/use-cases/update-kit"
import { calculateKitPricing, computeKitTotalCost } from "@/modules/kits/lib/kit-pricing"
import type { KitInput, PricingMode } from "@/modules/kits/schemas/kit"
import type { StockVariantSearchResult } from "@/modules/inventory/schemas/stock-variant"

export type KitFormItem = {
  key: string
  variantId: string
  quantityText: string
  productName: string
  productCode: string
  sku: string
  attributes: string
  averageCost: number
  availableQuantity: number
}

export function useKitForm(kitId: string | undefined) {
  const getUseCase = React.useMemo(() => new GetKitUseCase(), [])
  const createUseCase = React.useMemo(() => new CreateKitUseCase(), [])
  const updateUseCase = React.useMemo(() => new UpdateKitUseCase(), [])

  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [items, setItems] = React.useState<KitFormItem[]>([])
  const [pricingMode, setPricingMode] = React.useState<PricingMode>("margin")
  const [marginText, setMarginText] = React.useState("")
  const [markupText, setMarkupText] = React.useState("")
  const [isActive, setIsActive] = React.useState(true)
  const [loading, setLoading] = React.useState(Boolean(kitId))
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!kitId) {
      return
    }

    let cancelled = false

    void (async () => {
      setLoading(true)
      const result = await getUseCase.execute(kitId)

      if (cancelled) {
        return
      }

      if (result.error) {
        setFormError(result.message)
        setLoading(false)
        return
      }

      const kit = result.data

      setName(kit.name)
      setDescription(kit.description ?? "")
      setPricingMode(kit.pricingMode)
      setMarginText(formatDecimalInput(kit.desiredMarginPercent))
      setMarkupText(formatDecimalInput(kit.markupPercent))
      setIsActive(kit.isActive)
      setItems(
        kit.items.map((item, index) => ({
          key: `${item.variantId}-${index}`,
          variantId: item.variantId,
          quantityText: formatDecimalInput(item.quantity),
          productName: item.productName,
          productCode: item.productCode,
          sku: item.sku,
          attributes: item.attributes,
          averageCost: item.averageCost,
          availableQuantity: item.availableQuantity,
        })),
      )
      setLoading(false)
    })()

    return () => {
      cancelled = true
    }
  }, [kitId, getUseCase])

  const marginPercent = parseDecimalInput(marginText)
  const markupPercent = parseDecimalInput(markupText)

  const totalCost = computeKitTotalCost(
    items.map((item) => ({
      averageCost: item.averageCost,
      quantity: parseDecimalInput(item.quantityText),
    })),
  )

  const pricing = calculateKitPricing({
    totalCost,
    marginPercent,
    markupPercent,
    mode: pricingMode,
  })

  const addItem = React.useCallback((variant: StockVariantSearchResult) => {
    setItems((prev) => {
      if (prev.some((item) => item.variantId === variant.variantId)) {
        return prev
      }

      return [
        ...prev,
        {
          key: `${variant.variantId}-${Date.now()}`,
          variantId: variant.variantId,
          quantityText: "1",
          productName: variant.productName,
          productCode: variant.productCode,
          sku: variant.sku,
          attributes: variant.attributes,
          averageCost: variant.averageCost,
          availableQuantity: variant.quantity - variant.reservedQuantity,
        },
      ]
    })
  }, [])

  const removeItem = React.useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key))
  }, [])

  const setItemQuantity = React.useCallback((key: string, quantityText: string) => {
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantityText } : item)),
    )
  }, [])

  const submit = React.useCallback(async (): Promise<{ error: boolean }> => {
    setSubmitting(true)
    setFormError(null)

    const resolvedItems = items.map((item) => ({
      variantId: item.variantId,
      quantity: parseDecimalInput(item.quantityText),
    }))

    const input: KitInput = {
      name,
      description: description || null,
      items: resolvedItems,
      pricingMode,
      desiredMarginPercent: marginPercent,
      markupPercent,
      salePrice: roundMoney(pricing.suggestedPrice),
      minPrice: roundMoney(pricing.minPrice),
      isActive,
    }

    const result = kitId
      ? await updateUseCase.execute({ id: kitId, ...input })
      : await createUseCase.execute(input)

    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return { error: true }
    }

    return { error: false }
  }, [
    items,
    name,
    description,
    pricingMode,
    marginPercent,
    markupPercent,
    pricing,
    isActive,
    kitId,
    createUseCase,
    updateUseCase,
  ])

  return {
    name,
    description,
    items,
    pricingMode,
    marginText,
    markupText,
    isActive,
    loading,
    submitting,
    formError,
    totalCost,
    suggestedPrice: pricing.suggestedPrice,
    minPrice: pricing.minPrice,
    marginPercent: pricing.marginPercent,
    markupPercent: pricing.markupPercent,
    setName,
    setDescription,
    setPricingMode,
    setMarginText,
    setMarkupText,
    setIsActive,
    addItem,
    removeItem,
    setItemQuantity,
    submit,
  }
}
