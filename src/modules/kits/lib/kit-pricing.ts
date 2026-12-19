import { roundMoney } from "@/lib/money"
import { calculatePricing, calculateMinPrice } from "@/modules/pricing/lib/pricing-calculator"
import type { PricingMode } from "@/modules/kits/schemas/kit"

export type KitCostItem = {
  averageCost: number
  quantity: number
}

export type KitAvailabilityItem = {
  availableQuantity: number
  quantity: number
}

export function computeKitTotalCost(items: KitCostItem[]): number {
  return roundMoney(
    items.reduce((acc, item) => acc + item.averageCost * item.quantity, 0),
  )
}

export function computeKitAvailability(items: KitAvailabilityItem[]): number {
  if (items.length === 0) {
    return 0
  }

  return items.reduce(
    (min, item) =>
      Math.min(min, Math.floor(item.availableQuantity / item.quantity)),
    Number.POSITIVE_INFINITY,
  )
}

export type KitPricingInput = {
  totalCost: number
  marginPercent: number
  markupPercent: number
  mode: PricingMode
}

export type KitPricingOutput = {
  suggestedPrice: number
  minPrice: number
  marginPercent: number
  markupPercent: number
}

/**
 * Calcula preço sugerido e preço mínimo de um kit a partir do custo total.
 */
export function calculateKitPricing(input: KitPricingInput): KitPricingOutput {
  const minPrice = calculateMinPrice(input.totalCost, 0, 0, 0).value

  const pricing = calculatePricing({
    purchaseCost: input.totalCost,
    additionalCost: 0,
    taxPercent: 0,
    minMarginPercent: 0,
    marginPercent: input.marginPercent,
    markupPercent: input.markupPercent,
    mode: input.mode,
  })

  return {
    suggestedPrice: pricing.suggestedPrice,
    minPrice: minPrice > 0 ? minPrice : pricing.minPrice,
    marginPercent: pricing.marginPercent,
    markupPercent: pricing.markupPercent,
  }
}
