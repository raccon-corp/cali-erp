import type { PricingMode } from "@/modules/pricing/schemas/variant-pricing"

/**
 * Funções puras de cálculo de precificação.
 * Moeda: 2 casas decimais. Percentuais: 3 casas decimais.
 */

export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) {
    return 0
  }
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function roundPercent(value: number): number {
  if (!Number.isFinite(value)) {
    return 0
  }
  return Math.round((value + Number.EPSILON) * 1000) / 1000
}

export function baseCost(purchaseCost: number, additionalCost: number): number {
  return roundMoney(purchaseCost + additionalCost)
}

export type MinPriceResult = {
  value: number
  error: string | null
}

/**
 * Preço mínimo: custo base dividido pelo fator que cobre imposto + margem mínima.
 */
export function calculateMinPrice(
  purchaseCost: number,
  additionalCost: number,
  taxPercent: number,
  minMarginPercent: number,
): MinPriceResult {
  const cost = baseCost(purchaseCost, additionalCost)

  if (cost <= 0) {
    return { value: 0, error: null }
  }

  const denominator = 1 - (taxPercent + minMarginPercent) / 100

  if (denominator <= 0) {
    return {
      value: 0,
      error: "Imposto + margem mínima deve ser menor que 100%.",
    }
  }

  return { value: roundMoney(cost / denominator), error: null }
}

export type PricingInput = {
  purchaseCost: number
  additionalCost: number
  taxPercent: number
  minMarginPercent: number
  marginPercent: number
  markupPercent: number
  mode: PricingMode
}

export type PricingOutput = {
  cost: number
  suggestedPrice: number
  minPrice: number
  marginPercent: number
  markupPercent: number
  contributionAmount: number
  contributionPercent: number
}

/**
 * Calcula o preço sugerido e os indicadores derivados.
 * - Modo margem: preço = custo / (1 - (imposto + margem) / 100).
 * - Modo markup: preço = custo × (1 + markup / 100).
 */
export function calculatePricing(input: PricingInput): PricingOutput {
  const cost = baseCost(input.purchaseCost, input.additionalCost)
  const taxPercent = input.taxPercent
  const minMarginPercent = input.minMarginPercent

  const minPrice = calculateMinPrice(
    input.purchaseCost,
    input.additionalCost,
    taxPercent,
    minMarginPercent,
  ).value

  let suggestedPrice = 0
  let marginPercent = input.marginPercent
  let markupPercent = input.markupPercent

  if (cost > 0) {
    if (input.mode === "margin") {
      const denominator = 1 - (taxPercent + input.marginPercent) / 100

      if (denominator > 0) {
        suggestedPrice = roundMoney(cost / denominator)
        markupPercent = roundPercent((suggestedPrice / cost - 1) * 100)
      }
    } else {
      suggestedPrice = roundMoney(cost * (1 + input.markupPercent / 100))
      const taxAmount = roundMoney((suggestedPrice * taxPercent) / 100)
      const contribution = suggestedPrice - cost - taxAmount
      marginPercent =
        suggestedPrice > 0
          ? roundPercent((contribution / suggestedPrice) * 100)
          : 0
    }
  }

  const taxAmount = roundMoney((suggestedPrice * taxPercent) / 100)
  const contributionAmount = roundMoney(suggestedPrice - cost - taxAmount)
  const contributionPercent =
    suggestedPrice > 0
      ? roundPercent((contributionAmount / suggestedPrice) * 100)
      : 0

  return {
    cost,
    suggestedPrice,
    minPrice,
    marginPercent,
    markupPercent,
    contributionAmount,
    contributionPercent,
  }
}

/**
 * Margem de contribuição praticada sobre um preço de venda informado.
 */
export function calculatePracticedContribution(
  salePrice: number,
  purchaseCost: number,
  additionalCost: number,
  taxPercent: number,
): { contributionAmount: number; contributionPercent: number } {
  const cost = baseCost(purchaseCost, additionalCost)
  const taxAmount = roundMoney((salePrice * taxPercent) / 100)
  const contributionAmount = roundMoney(salePrice - cost - taxAmount)
  const contributionPercent =
    salePrice > 0
      ? roundPercent((contributionAmount / salePrice) * 100)
      : 0

  return { contributionAmount, contributionPercent }
}

export function applyAdjustmentValue(
  price: number,
  valueType: "percentage" | "value",
  value: number,
): number {
  if (valueType === "percentage") {
    return roundMoney(price * (1 + value / 100))
  }
  return roundMoney(price + value)
}

export type PaymentSimulationOutput = {
  feeAmount: number
  netAmount: number
  installmentAmount: number
  contributionAmount: number
  contributionPercent: number
  belowMinMargin: boolean
}

/**
 * Simulação por forma de pagamento (RF-020).
 * A taxa é aplicada sobre o preço de venda informado.
 */
export function simulatePayment(
  salePrice: number,
  purchaseCost: number,
  additionalCost: number,
  taxPercent: number,
  minMarginPercent: number,
  feePercent: number,
  installments: number,
): PaymentSimulationOutput {
  const cost = baseCost(purchaseCost, additionalCost)
  const feeAmount = roundMoney((salePrice * feePercent) / 100)
  const netAmount = roundMoney(salePrice - feeAmount)
  const taxAmount = roundMoney((salePrice * taxPercent) / 100)
  const contributionAmount = roundMoney(netAmount - cost - taxAmount)
  const contributionPercent =
    netAmount > 0
      ? roundPercent((contributionAmount / netAmount) * 100)
      : 0
  const installmentAmount =
    installments > 0 ? roundMoney(netAmount / installments) : 0

  return {
    feeAmount,
    netAmount,
    installmentAmount,
    contributionAmount,
    contributionPercent,
    belowMinMargin: contributionPercent < minMarginPercent,
  }
}

export type PriceAdjustmentItemInput = {
  oldSalePrice: number
  oldMinPrice: number
  suggestedPrice: number
  purchaseCost: number
  additionalCost: number
  taxRate: number
  marginPercent: number
  markupPercent: number
  pricingMode: PricingMode
}

export type PriceAdjustmentItemOutput = {
  newSalePrice: number
  newMinPrice: number
  suggestedPrice: number
  invalid: boolean
  message: string | null
}

/**
 * Calcula o resultado do reajuste para uma variação (RF-021).
 */
export function computePriceAdjustment(
  item: PriceAdjustmentItemInput,
  calculationMode: "current_price" | "recalculate",
  valueType: "percentage" | "value",
  value: number,
  minMarginPercent: number,
): PriceAdjustmentItemOutput {
  const cost = baseCost(item.purchaseCost, item.additionalCost)
  let newSalePrice = item.oldSalePrice
  let newMinPrice = item.oldMinPrice
  let suggestedPrice = item.suggestedPrice

  if (calculationMode === "current_price") {
    newSalePrice = applyAdjustmentValue(item.oldSalePrice, valueType, value)
    newMinPrice =
      item.oldMinPrice > 0
        ? applyAdjustmentValue(item.oldMinPrice, valueType, value)
        : 0
  } else {
    if (cost <= 0) {
      return {
        newSalePrice: 0,
        newMinPrice: 0,
        suggestedPrice: 0,
        invalid: true,
        message: "Informe o custo para recalcular.",
      }
    }

    const minRes = calculateMinPrice(
      item.purchaseCost,
      item.additionalCost,
      item.taxRate,
      minMarginPercent,
    )

    if (minRes.error) {
      return {
        newSalePrice: 0,
        newMinPrice: 0,
        suggestedPrice: 0,
        invalid: true,
        message: minRes.error,
      }
    }

    const pricing = calculatePricing({
      purchaseCost: item.purchaseCost,
      additionalCost: item.additionalCost,
      taxPercent: item.taxRate,
      minMarginPercent,
      marginPercent: item.marginPercent,
      markupPercent: item.markupPercent,
      mode: item.pricingMode,
    })

    if (pricing.suggestedPrice <= 0) {
      return {
        newSalePrice: 0,
        newMinPrice: 0,
        suggestedPrice: 0,
        invalid: true,
        message: "Imposto + margem deve ser menor que 100%.",
      }
    }

    newSalePrice = pricing.suggestedPrice
    newMinPrice = pricing.minPrice
    suggestedPrice = pricing.suggestedPrice
  }

  const minRes = calculateMinPrice(
    item.purchaseCost,
    item.additionalCost,
    item.taxRate,
    minMarginPercent,
  )
  const floor = minRes.error ? 0 : minRes.value

  if (newSalePrice < 0 || newMinPrice < 0) {
    return {
      newSalePrice,
      newMinPrice,
      suggestedPrice,
      invalid: true,
      message: "O reajuste gera preço negativo.",
    }
  }

  if (newMinPrice > newSalePrice) {
    return {
      newSalePrice,
      newMinPrice,
      suggestedPrice,
      invalid: true,
      message: "Preço mínimo acima do preço de venda.",
    }
  }

  if (floor > 0 && newSalePrice < floor) {
    return {
      newSalePrice,
      newMinPrice,
      suggestedPrice,
      invalid: true,
      message: "Preço de venda abaixo do piso.",
    }
  }

  if (newMinPrice > 0 && newMinPrice < floor) {
    return {
      newSalePrice,
      newMinPrice,
      suggestedPrice,
      invalid: true,
      message: "Preço mínimo abaixo do piso.",
    }
  }

  return { newSalePrice, newMinPrice, suggestedPrice, invalid: false, message: null }
}
