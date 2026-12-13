import type { ManualMovementType } from "@/modules/inventory/schemas/stock-movement"

export type StockState = {
  quantity: number
  reservedQuantity: number
  averageCost: number
  totalValue: number
}

export const roundQuantity = (value: number): number =>
  Math.round((value + Number.EPSILON) * 1000) / 1000

export const roundCurrency = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100

/**
 * Deriva a direção de uma movimentação manual a partir do tipo.
 * Ajustes (adjustment) podem aumentar ou reduzir; os demais tipos
 * têm direção fixa.
 */
export function getManualDirection(
  type: ManualMovementType,
  adjustmentDirection?: 1 | -1,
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
      return adjustmentDirection ?? 1
  }
}

export type ApplyMovementParams = {
  current: StockState
  direction: 1 | -1
  quantity: number
  /** Custo informado para entradas. Quando ausente, usa o custo médio atual. */
  unitCost?: number
  /** Custo fixo usado em estornos para preservar o valor original. */
  costOverride?: number
}

export type ApplyMovementResult =
  | {
      ok: true
      state: StockState
      unitCost: number
      totalCost: number
    }
  | {
      ok: false
      message: string
      available: number
      reservedQuantity: number
    }

export function applyMovement(
  params: ApplyMovementParams,
): ApplyMovementResult {
  const { current, direction } = params
  const quantity = roundQuantity(params.quantity)

  if (direction === 1) {
    const unitCost = roundCurrency(
      params.costOverride ??
        params.unitCost ??
        (current.quantity > 0 ? current.averageCost : 0),
    )
    const totalCost = roundCurrency(quantity * unitCost)
    const newQuantity = roundQuantity(current.quantity + quantity)
    const newTotalValue = roundCurrency(current.totalValue + totalCost)
    const newAverageCost =
      newQuantity > 0 ? roundCurrency(newTotalValue / newQuantity) : 0

    return {
      ok: true,
      state: {
        quantity: newQuantity,
        reservedQuantity: current.reservedQuantity,
        averageCost: newAverageCost,
        totalValue: newTotalValue,
      },
      unitCost,
      totalCost,
    }
  }

  const available = roundQuantity(current.quantity - current.reservedQuantity)

  if (quantity > current.quantity) {
    return {
      ok: false,
      message: `Estoque insuficiente: saldo atual ${current.quantity}.`,
      available,
      reservedQuantity: current.reservedQuantity,
    }
  }

  if (quantity > available) {
    return {
      ok: false,
      message: `Estoque insuficiente: ${current.reservedQuantity} unidade(s) reservada(s). Disponível ${available}.`,
      available,
      reservedQuantity: current.reservedQuantity,
    }
  }

  const hasOverride = params.costOverride != null
  const unitCost = roundCurrency(
    params.costOverride != null ? params.costOverride : current.averageCost,
  )
  const totalCost = roundCurrency(quantity * unitCost)
  const newQuantity = roundQuantity(current.quantity - quantity)

  let newAverageCost: number
  let newTotalValue: number

  if (hasOverride) {
    newTotalValue = roundCurrency(current.totalValue - totalCost)
    newAverageCost =
      newQuantity > 0 ? roundCurrency(newTotalValue / newQuantity) : 0
  } else {
    newAverageCost = newQuantity > 0 ? current.averageCost : 0
    newTotalValue = roundCurrency(newQuantity * current.averageCost)
  }

  return {
    ok: true,
    state: {
      quantity: newQuantity,
      reservedQuantity: current.reservedQuantity,
      averageCost: newAverageCost,
      totalValue: newTotalValue,
    },
    unitCost,
    totalCost,
  }
}
