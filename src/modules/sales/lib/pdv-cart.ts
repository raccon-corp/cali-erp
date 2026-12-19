import { roundMoney, sum } from "@/lib/money"

export type PdvCartComponent = {
  variantId: string
  quantity: number
}

export type PdvCartLine = {
  key: string
  itemType: "variant" | "kit"
  variantId: string | null
  kitId: string | null
  description: string
  unitPrice: number
  quantity: number
  discountAmount: number
  originalUnitPrice: number | null
  promotionId: string | null
  components: PdvCartComponent[]
  stockAvailable: number
}

export function lineSubtotal(line: PdvCartLine): number {
  return roundMoney(line.unitPrice * line.quantity)
}

export function lineTotal(line: PdvCartLine): number {
  return roundMoney(lineSubtotal(line) - line.discountAmount)
}

export function cartSubtotal(lines: PdvCartLine[]): number {
  return sum(lines.map(lineSubtotal))
}

export function cartItemDiscount(lines: PdvCartLine[]): number {
  return sum(lines.map((line) => line.discountAmount))
}

export function cartTotal(lines: PdvCartLine[], saleDiscount: number): number {
  return roundMoney(cartSubtotal(lines) - cartItemDiscount(lines) - saleDiscount)
}

export function computeKitComponents(
  kit: { items: { variantId: string; quantity: number }[] },
  quantity: number,
): PdvCartComponent[] {
  return kit.items.map((item) => ({
    variantId: item.variantId,
    quantity: roundMoney(item.quantity * quantity),
  }))
}
