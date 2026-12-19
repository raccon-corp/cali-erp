import * as React from "react"

import { formatCurrencyInput, parseDecimalInput, parseDecimalInputStrict } from "@/lib/parse-decimal"
import { roundMoney } from "@/lib/money"
import type { Result } from "@/lib/result"
import type { PurchaseOrderDetail } from "@/modules/purchases/schemas/purchase-order"
import type { StockVariantSearchResult } from "@/modules/inventory/schemas/stock-variant"
import { CreatePurchaseOrderUseCase } from "@/modules/purchases/use-cases/create-purchase-order"
import { GetPurchaseOrderUseCase } from "@/modules/purchases/use-cases/get-purchase-order"
import { UpdatePurchaseOrderUseCase } from "@/modules/purchases/use-cases/update-purchase-order"

export type PurchaseOrderFormItem = {
  clientId: string
  variantId: string
  productName: string
  productCode: string
  sku: string
  attributes: string
  quantity: string
  unitCost: string
  discountAmount: string
}

export type PurchaseOrderFormFields = {
  supplierId: string
  orderDate: string
  expectedDate: string
  paymentTerms: string
  discountAmount: string
  freightAmount: string
  otherCosts: string
  notes: string
}

type SubmitResult = { id: string }

let itemCounter = 0
function nextClientId(): string {
  itemCounter += 1
  return `item-${Date.now()}-${itemCounter}`
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function toFormItem(
  item: PurchaseOrderDetail["items"][number],
): PurchaseOrderFormItem {
  return {
    clientId: nextClientId(),
    variantId: item.variantId,
    productName: item.productName,
    productCode: item.productCode,
    sku: item.sku,
    attributes: item.attributes,
    quantity: String(item.quantity),
    unitCost: formatCurrencyInput(item.unitCost),
    discountAmount: formatCurrencyInput(item.discountAmount),
  }
}

export function usePurchaseOrderForm(orderId?: string) {
  const getUseCase = React.useMemo(() => new GetPurchaseOrderUseCase(), [])
  const createUseCase = React.useMemo(
    () => new CreatePurchaseOrderUseCase(),
    [],
  )
  const updateUseCase = React.useMemo(
    () => new UpdatePurchaseOrderUseCase(),
    [],
  )

  const [fields, setFields] = React.useState<PurchaseOrderFormFields>({
    supplierId: "",
    orderDate: today(),
    expectedDate: "",
    paymentTerms: "",
    discountAmount: "",
    freightAmount: "",
    otherCosts: "",
    notes: "",
  })
  const [items, setItems] = React.useState<PurchaseOrderFormItem[]>([])
  const [loading, setLoading] = React.useState(Boolean(orderId))
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({})
  const [editableStatus, setEditableStatus] = React.useState<string | null>(
    null,
  )

  React.useEffect(() => {
    if (!orderId) {
      return
    }

    let active = true

    getUseCase.execute(orderId).then((result) => {
      if (!active) {
        return
      }

      if (result.error) {
        setFormError(result.message)
        setLoading(false)
        return
      }

      const order = result.data

      setFields({
        supplierId: order.supplierId,
        orderDate: order.orderDate,
        expectedDate: order.expectedDate ?? "",
        paymentTerms: order.paymentTerms ?? "",
        discountAmount: formatCurrencyInput(order.discountAmount),
        freightAmount: formatCurrencyInput(order.freightAmount),
        otherCosts: formatCurrencyInput(order.otherCosts),
        notes: order.notes ?? "",
      })
      setItems(order.items.map(toFormItem))
      setEditableStatus(order.status)
      setLoading(false)
    })

    return () => {
      active = false
    }
  }, [getUseCase, orderId])

  const setField = React.useCallback(
    <K extends keyof PurchaseOrderFormFields>(
      key: K,
      value: PurchaseOrderFormFields[K],
    ) => {
      setFields((prev) => ({ ...prev, [key]: value }))
    },
    [],
  )

  const addItem = React.useCallback(
    (variant: StockVariantSearchResult) => {
      setItems((prev) => {
        if (prev.some((item) => item.variantId === variant.variantId)) {
          return prev
        }

        return [
          ...prev,
          {
            clientId: nextClientId(),
            variantId: variant.variantId,
            productName: variant.productName,
            productCode: variant.productCode,
            sku: variant.sku,
            attributes: variant.attributes,
            quantity: "1",
            unitCost: formatCurrencyInput(variant.purchaseCost),
            discountAmount: "",
          },
        ]
      })
    },
    [],
  )

  const removeItem = React.useCallback((clientId: string) => {
    setItems((prev) => prev.filter((item) => item.clientId !== clientId))
  }, [])

  const updateItem = React.useCallback(
    <K extends keyof PurchaseOrderFormItem>(
      clientId: string,
      key: K,
      value: PurchaseOrderFormItem[K],
    ) => {
      setItems((prev) =>
        prev.map((item) =>
          item.clientId === clientId ? { ...item, [key]: value } : item,
        ),
      )
    },
    [],
  )

  const computedTotals = React.useMemo(() => {
    let subtotal = 0

    for (const item of items) {
      const quantity = parseDecimalInput(item.quantity)
      const unitCost = parseDecimalInput(item.unitCost)
      const discount = parseDecimalInput(item.discountAmount)
      subtotal = roundMoney(subtotal + roundMoney(quantity * unitCost - discount))
    }

    const discountAmount = parseDecimalInput(fields.discountAmount)
    const freightAmount = parseDecimalInput(fields.freightAmount)
    const otherCosts = parseDecimalInput(fields.otherCosts)
    const total = roundMoney(
      subtotal - discountAmount + freightAmount + otherCosts,
    )

    return { subtotal, total }
  }, [items, fields.discountAmount, fields.freightAmount, fields.otherCosts])

  const submit = React.useCallback(
    async (status: "draft" | "ordered"): Promise<Result<SubmitResult>> => {
      setFieldErrors({})
      setFormError(null)

      const errors: Record<string, string> = {}

      if (!fields.supplierId) {
        errors.supplierId = "Informe o fornecedor."
      }
      if (!fields.orderDate) {
        errors.orderDate = "Informe a data de emissão."
      }
      if (items.length === 0) {
        errors.items = "Adicione ao menos um item."
      }

      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors)
        return { error: true, message: errors.supplierId ?? errors.orderDate ?? errors.items ?? "Dados inválidos." }
      }

      const parsedItems = items.map((item) => {
        const quantity = parseDecimalInputStrict(item.quantity)
        const unitCost = parseDecimalInput(item.unitCost)
        const discountAmount = parseDecimalInput(item.discountAmount)

        return {
          variantId: item.variantId,
          quantity: quantity ?? 0,
          unitCost,
          discountAmount,
        }
      })

      if (parsedItems.some((item) => item.quantity <= 0)) {
        setFieldErrors({ items: "Informe uma quantidade válida para todos os itens." })
        return { error: true, message: "Informe uma quantidade válida para todos os itens." }
      }

      setSubmitting(true)

      const input = {
        supplierId: fields.supplierId,
        orderDate: fields.orderDate,
        expectedDate: fields.expectedDate || null,
        paymentTerms: fields.paymentTerms || null,
        discountAmount: parseDecimalInput(fields.discountAmount),
        freightAmount: parseDecimalInput(fields.freightAmount),
        otherCosts: parseDecimalInput(fields.otherCosts),
        notes: fields.notes || null,
        status,
        items: parsedItems,
      }

      const result = orderId
        ? await updateUseCase.execute({ ...input, id: orderId })
        : await createUseCase.execute(input)

      setSubmitting(false)

      if (result.error) {
        setFormError(result.message)
        return result
      }

      return { error: false, data: { id: result.data.id } }
    },
    [createUseCase, updateUseCase, fields, items, orderId],
  )

  return {
    fields,
    items,
    loading,
    submitting,
    formError,
    fieldErrors,
    editableStatus,
    computedTotals,
    setField,
    addItem,
    removeItem,
    updateItem,
    submit,
  }
}
