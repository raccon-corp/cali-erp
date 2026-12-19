import * as React from "react"

import { formatDecimalInput, parseDecimalInput } from "@/lib/parse-decimal"
import { roundMoney } from "@/lib/money"
import { GetPromotionUseCase } from "@/modules/kits/use-cases/get-promotion"
import { CreatePromotionUseCase } from "@/modules/kits/use-cases/create-promotion"
import { UpdatePromotionUseCase } from "@/modules/kits/use-cases/update-promotion"
import type {
  DiscountType,
  PromotionItemRole,
  PromotionKind,
  PromotionTargetType,
} from "@/modules/kits/schemas/promotion"
import type { StockVariantSearchResult } from "@/modules/inventory/schemas/stock-variant"
import type { Category } from "@/modules/products/schemas/category"

export type PromoTargetForm = {
  key: string
  targetType: PromotionTargetType
  targetId: string
  targetLabel: string
}

export type PromoItemForm = {
  key: string
  role: PromotionItemRole
  kind: "variant" | "kit"
  id: string
  label: string
  quantityText: string
}

export function usePromotionForm(promotionId: string | undefined) {
  const getUseCase = React.useMemo(() => new GetPromotionUseCase(), [])
  const createUseCase = React.useMemo(() => new CreatePromotionUseCase(), [])
  const updateUseCase = React.useMemo(() => new UpdatePromotionUseCase(), [])

  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [kind, setKind] = React.useState<PromotionKind>("quantity_discount")
  const [discountType, setDiscountType] = React.useState<DiscountType>("percentage")
  const [valueText, setValueText] = React.useState("")
  const [minQuantityText, setMinQuantityText] = React.useState("1")
  const [startsAt, setStartsAt] = React.useState("")
  const [endsAt, setEndsAt] = React.useState("")
  const [isActive, setIsActive] = React.useState(true)
  const [priorityText, setPriorityText] = React.useState("0")
  const [maxUsesText, setMaxUsesText] = React.useState("")
  const [maxUsesPerCustomerText, setMaxUsesPerCustomerText] = React.useState("")
  const [stackable, setStackable] = React.useState(false)
  const [targets, setTargets] = React.useState<PromoTargetForm[]>([])
  const [items, setItems] = React.useState<PromoItemForm[]>([])
  const [loading, setLoading] = React.useState(Boolean(promotionId))
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!promotionId) {
      return
    }

    let cancelled = false

    void (async () => {
      setLoading(true)
      const result = await getUseCase.execute(promotionId)

      if (cancelled) {
        return
      }

      if (result.error) {
        setFormError(result.message)
        setLoading(false)
        return
      }

      const promo = result.data

      setName(promo.name)
      setDescription(promo.description ?? "")
      setKind(promo.kind)
      setDiscountType(promo.discountType)
      setValueText(formatDecimalInput(promo.value))
      setMinQuantityText(String(promo.minQuantity))
      setStartsAt(promo.startsAt ? toDateInput(promo.startsAt) : "")
      setEndsAt(promo.endsAt ? toDateInput(promo.endsAt) : "")
      setIsActive(promo.isActive)
      setPriorityText(String(promo.priority))
      setMaxUsesText(promo.maxUses != null ? String(promo.maxUses) : "")
      setMaxUsesPerCustomerText(
        promo.maxUsesPerCustomer != null ? String(promo.maxUsesPerCustomer) : "",
      )
      setStackable(promo.stackable)
      setTargets(
        promo.targets.map((target, index) => ({
          key: `${target.targetId}-${index}`,
          targetType: target.targetType,
          targetId: target.targetId,
          targetLabel: target.targetLabel,
        })),
      )
      setItems(
        promo.items.map((item, index) => ({
          key: `item-${index}`,
          role: item.role,
          kind: item.variantId ? "variant" : "kit",
          id: item.variantId ?? item.kitId ?? "",
          label: item.label,
          quantityText: formatDecimalInput(item.quantity),
        })),
      )
      setLoading(false)
    })()

    return () => {
      cancelled = true
    }
  }, [promotionId, getUseCase])

  const addVariantTarget = React.useCallback((variant: StockVariantSearchResult) => {
    setTargets((prev) => {
      if (prev.some((target) => target.targetId === variant.variantId && target.targetType === "variant")) {
        return prev
      }
      return [
        ...prev,
        {
          key: `${variant.variantId}-${Date.now()}`,
          targetType: "variant",
          targetId: variant.variantId,
          targetLabel: `${variant.productName} (${variant.sku})`,
        },
      ]
    })
  }, [])

  const addKitTarget = React.useCallback(
    (kit: { id: string; name: string }) => {
      setTargets((prev) => {
        if (prev.some((target) => target.targetId === kit.id && target.targetType === "kit")) {
          return prev
        }
        return [
          ...prev,
          { key: `${kit.id}-${Date.now()}`, targetType: "kit", targetId: kit.id, targetLabel: kit.name },
        ]
      })
    },
    [],
  )

  const addCategoryTarget = React.useCallback((category: Category) => {
    setTargets((prev) => {
      if (prev.some((target) => target.targetId === category.id && target.targetType === "category")) {
        return prev
      }
      return [
        ...prev,
        {
          key: `${category.id}-${Date.now()}`,
          targetType: "category",
          targetId: category.id,
          targetLabel: category.name,
        },
      ]
    })
  }, [])

  const removeTarget = React.useCallback((key: string) => {
    setTargets((prev) => prev.filter((target) => target.key !== key))
  }, [])

  const addItem = React.useCallback(
    (
      role: PromotionItemRole,
      kind: "variant" | "kit",
      id: string,
      label: string,
    ) => {
      setItems((prev) => [
        ...prev,
        {
          key: `${role}-${kind}-${id}-${Date.now()}`,
          role,
          kind,
          id,
          label,
          quantityText: "1",
        },
      ])
    },
    [],
  )

  const removeItem = React.useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key))
  }, [])

  const setItemQuantity = React.useCallback((key: string, quantityText: string) => {
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantityText } : item)),
    )
  }, [])

  const setItemRole = React.useCallback((key: string, role: PromotionItemRole) => {
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, role } : item)),
    )
  }, [])

  const submit = React.useCallback(async (): Promise<{ error: boolean }> => {
    setSubmitting(true)
    setFormError(null)

    const value = parseDecimalInput(valueText)
    const minQuantity = Math.max(1, Math.trunc(parseDecimalInput(minQuantityText) || 1))
    const priority = Math.trunc(parseDecimalInput(priorityText) || 0)
    const maxUsesTextTrimmed = maxUsesText.trim()
    const maxUsesPerCustomerTrimmed = maxUsesPerCustomerText.trim()

    const input = {
      name,
      description: description || null,
      kind,
      discountType,
      value:
        discountType === "percentage" ? Math.min(100, value) : roundMoney(value),
      minQuantity,
      startsAt: startsAt || null,
      endsAt: endsAt || null,
      isActive,
      priority,
      maxUses: maxUsesTextTrimmed ? Math.trunc(parseDecimalInput(maxUsesTextTrimmed)) : null,
      maxUsesPerCustomer: maxUsesPerCustomerTrimmed
        ? Math.trunc(parseDecimalInput(maxUsesPerCustomerTrimmed))
        : null,
      stackable,
      targets: targets.map((target) => ({
        targetType: target.targetType,
        targetId: target.targetId,
      })),
      items: items.map((item) => ({
        role: item.role,
        variantId: item.kind === "variant" ? item.id : null,
        kitId: item.kind === "kit" ? item.id : null,
        quantity: parseDecimalInput(item.quantityText) || 1,
      })),
    }

    const result = promotionId
      ? await updateUseCase.execute({ id: promotionId, ...input })
      : await createUseCase.execute(input)

    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return { error: true }
    }

    return { error: false }
  }, [
    name,
    description,
    kind,
    discountType,
    valueText,
    minQuantityText,
    startsAt,
    endsAt,
    isActive,
    priorityText,
    maxUsesText,
    maxUsesPerCustomerText,
    stackable,
    targets,
    items,
    promotionId,
    createUseCase,
    updateUseCase,
  ])

  return {
    name,
    description,
    kind,
    discountType,
    valueText,
    minQuantityText,
    startsAt,
    endsAt,
    isActive,
    priorityText,
    maxUsesText,
    maxUsesPerCustomerText,
    stackable,
    targets,
    items,
    loading,
    submitting,
    formError,
    setName,
    setDescription,
    setKind,
    setDiscountType,
    setValueText,
    setMinQuantityText,
    setStartsAt,
    setEndsAt,
    setIsActive,
    setPriorityText,
    setMaxUsesText,
    setMaxUsesPerCustomerText,
    setStackable,
    addVariantTarget,
    addKitTarget,
    addCategoryTarget,
    removeTarget,
    addItem,
    removeItem,
    setItemQuantity,
    setItemRole,
    submit,
  }
}

function toDateInput(iso: string): string {
  const date = new Date(iso)

  if (Number.isNaN(date.getTime())) {
    return ""
  }

  return date.toISOString().slice(0, 10)
}
