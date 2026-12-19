import * as React from "react"

import { formatCurrencyInput, parseDecimalInput, parseDecimalInputStrict } from "@/lib/parse-decimal"
import { roundMoney, roundQuantity, splitInstallments } from "@/lib/money"
import type { Result } from "@/lib/result"
import type { PurchaseOrderDetail } from "@/modules/purchases/schemas/purchase-order"
import { GetPurchaseOrderUseCase } from "@/modules/purchases/use-cases/get-purchase-order"
import { ReceivePurchaseUseCase } from "@/modules/purchases/use-cases/receive-purchase"

export type ReceiptFormItem = {
  orderItemId: string
  variantId: string
  productName: string
  sku: string
  attributes: string
  orderedQuantity: number
  receivedQuantity: number
  quantity: string
  unitCost: string
}

type SubmitResult = { receiptId: string; code: string }

function toReceiptItem(
  item: PurchaseOrderDetail["items"][number],
): ReceiptFormItem {
  const remaining = roundQuantity(item.quantity - item.receivedQuantity)

  return {
    orderItemId: item.id,
    variantId: item.variantId,
    productName: item.productName,
    sku: item.sku,
    attributes: item.attributes,
    orderedQuantity: item.quantity,
    receivedQuantity: item.receivedQuantity,
    quantity: remaining > 0 ? String(remaining) : "",
    unitCost: formatCurrencyInput(item.unitCost),
  }
}

export function usePurchaseReceipt(orderId?: string) {
  const getUseCase = React.useMemo(() => new GetPurchaseOrderUseCase(), [])
  const receiveUseCase = React.useMemo(() => new ReceivePurchaseUseCase(), [])

  const [order, setOrder] = React.useState<PurchaseOrderDetail | null>(null)
  const [items, setItems] = React.useState<ReceiptFormItem[]>([])
  const [loading, setLoading] = React.useState(Boolean(orderId))
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({})

  const [locationId, setLocationId] = React.useState("")
  const [receivedAt, setReceivedAt] = React.useState("")
  const [invoiceNumber, setInvoiceNumber] = React.useState("")
  const [invoiceDate, setInvoiceDate] = React.useState("")
  const [notes, setNotes] = React.useState("")

  const [payableEnabled, setPayableEnabled] = React.useState(false)
  const [installmentCount, setInstallmentCount] = React.useState("1")
  const [firstDueDate, setFirstDueDate] = React.useState("")
  const [intervalDays, setIntervalDays] = React.useState("30")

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

      setOrder(result.data)
      setItems(result.data.items.map(toReceiptItem))
      setLoading(false)
    })

    return () => {
      active = false
    }
  }, [getUseCase, orderId])

  const setItemQuantity = React.useCallback((orderItemId: string, value: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.orderItemId === orderItemId ? { ...item, quantity: value } : item,
      ),
    )
  }, [])

  const computedTotal = React.useMemo(() => {
    let total = 0

    for (const item of items) {
      const quantity = parseDecimalInput(item.quantity)
      const unitCost = parseDecimalInput(item.unitCost)
      total = roundMoney(total + roundMoney(quantity * unitCost))
    }

    return total
  }, [items])

  const submit = React.useCallback(async (): Promise<Result<SubmitResult>> => {
    setFieldErrors({})
    setFormError(null)

    const errors: Record<string, string> = {}

    if (!orderId) {
      errors.form = "Pedido não informado."
    }
    if (!locationId) {
      errors.locationId = "Informe o local de estoque."
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return { error: true, message: errors.form ?? errors.locationId ?? "Dados inválidos." }
    }

    const receiptItems = items
      .filter((item) => {
        const quantity = parseDecimalInputStrict(item.quantity)
        return quantity !== null && quantity > 0
      })
      .map((item) => {
        const quantity = roundQuantity(parseDecimalInput(item.quantity))
        const unitCost = roundMoney(parseDecimalInput(item.unitCost))

        return {
          orderItemId: item.orderItemId,
          variantId: item.variantId,
          quantity,
          unitCost,
        }
      })

    if (receiptItems.length === 0) {
      setFieldErrors({ items: "Informe ao menos um item para receber." })
      return { error: true, message: "Informe ao menos um item para receber." }
    }

    const total = roundMoney(
      receiptItems.reduce((sum, item) => sum + roundMoney(item.quantity * item.unitCost), 0),
    )

    let payable: {
      description: string | null
      competenceDate: string | null
      totalAmount: number
      installments: { number: number; dueDate: string; amount: number }[]
    } | null = null

    if (payableEnabled) {
      const count = Math.max(1, Math.trunc(Number(installmentCount) || 1))
      const split = splitInstallments(total, count)
      const baseDate = firstDueDate || new Date().toISOString().slice(0, 10)
      const interval = Math.max(0, Math.trunc(Number(intervalDays) || 0))

      const installments = split.values.map((amount, index) => {
        const due = new Date(baseDate)
        due.setDate(due.getDate() + interval * index)
        return {
          number: index + 1,
          dueDate: due.toISOString().slice(0, 10),
          amount,
        }
      })

      payable = {
        description: order ? `Compra ${order.code}` : null,
        competenceDate: invoiceDate || null,
        totalAmount: total,
        installments,
      }
    }

    setSubmitting(true)

    const result = await receiveUseCase.execute({
      orderId: orderId ?? "",
      locationId,
      receivedAt: receivedAt || null,
      invoiceNumber: invoiceNumber || null,
      invoiceDate: invoiceDate || null,
      notes: notes || null,
      items: receiptItems,
      generatePayable: payableEnabled,
      payable,
    })

    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return result
    }

    return { error: false, data: result.data }
  }, [
    receiveUseCase,
    orderId,
    locationId,
    receivedAt,
    invoiceNumber,
    invoiceDate,
    notes,
    items,
    payableEnabled,
    installmentCount,
    firstDueDate,
    intervalDays,
    order,
  ])

  return {
    order,
    items,
    loading,
    submitting,
    formError,
    fieldErrors,
    computedTotal,
    locationId,
    setLocationId,
    receivedAt,
    setReceivedAt,
    invoiceNumber,
    setInvoiceNumber,
    invoiceDate,
    setInvoiceDate,
    notes,
    setNotes,
    payableEnabled,
    setPayableEnabled,
    installmentCount,
    setInstallmentCount,
    firstDueDate,
    setFirstDueDate,
    intervalDays,
    setIntervalDays,
    setItemQuantity,
    submit,
  }
}
