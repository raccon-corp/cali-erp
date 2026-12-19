import { roundMoney, roundQuantity } from "@/lib/money"
import type { PurchaseOrderItemInput } from "@/modules/purchases/schemas/purchase-order"

export type PricedOrderItem = {
  variantId: string
  quantity: number
  unitCost: number
  discountAmount: number
  total: number
}

export type PurchaseOrderTotals = {
  items: PricedOrderItem[]
  subtotal: number
  total: number
}

/**
 * Calcula os totais de um pedido de compra:
 * - total do item = quantidade × custo unitário − desconto do item;
 * - subtotal = soma dos totais dos itens;
 * - total = subtotal − desconto + frete + outras despesas.
 */
export function computePurchaseOrderTotals(
  items: PurchaseOrderItemInput[],
  discountAmount: number,
  freightAmount: number,
  otherCosts: number,
): PurchaseOrderTotals {
  const pricedItems: PricedOrderItem[] = items.map((item) => {
    const quantity = roundQuantity(item.quantity)
    const unitCost = roundMoney(item.unitCost)
    const itemDiscount = roundMoney(item.discountAmount ?? 0)
    const total = roundMoney(quantity * unitCost - itemDiscount)

    return {
      variantId: item.variantId,
      quantity,
      unitCost,
      discountAmount: itemDiscount,
      total,
    }
  })

  const subtotal = roundMoney(
    pricedItems.reduce((sum, item) => sum + item.total, 0),
  )

  const total = roundMoney(
    subtotal - roundMoney(discountAmount) + roundMoney(freightAmount) + roundMoney(otherCosts),
  )

  return { items: pricedItems, subtotal, total }
}
