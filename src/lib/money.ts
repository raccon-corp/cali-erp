/**
 * Funções financeiras compartilhadas.
 * Moeda: 2 casas decimais. Percentuais: 3 casas decimais.
 * Quantidades: 3 casas decimais.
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

export function roundQuantity(value: number): number {
  if (!Number.isFinite(value)) {
    return 0
  }
  return Math.round((value + Number.EPSILON) * 1000) / 1000
}

export type InstallmentsResult = {
  values: number[]
  total: number
}

/**
 * Divide um total em parcelas iguais, concentrando a diferença de
 * arredondamento na última parcela.
 */
export function splitInstallments(total: number, count: number): InstallmentsResult {
  const safeCount = Math.max(1, Math.trunc(count))
  const totalRounded = roundMoney(total)
  const base = Math.floor((totalRounded / safeCount) * 100) / 100
  const values: number[] = []

  let acc = 0
  for (let index = 0; index < safeCount; index++) {
    if (index === safeCount - 1) {
      const last = roundMoney(totalRounded - acc)
      values.push(last)
      acc = roundMoney(acc + last)
    } else {
      values.push(base)
      acc = roundMoney(acc + base)
    }
  }

  return { values, total: acc }
}

export type ChargesInput = {
  amount: number
  overdueDays: number
  interestPercentMonth: number
  finePercent: number
  graceDays?: number
}

export type ChargesResult = {
  interest: number
  fine: number
  total: number
}

/**
 * Calcula juros (pro rata dia, sobre o percentual mensal) e multa
 * considerando dias de atraso e carência.
 */
export function calculateCharges(input: ChargesInput): ChargesResult {
  const graceDays = Math.max(0, input.graceDays ?? 0)
  const overdueDays = Math.max(0, Math.trunc(input.overdueDays) - graceDays)
  const amount = roundMoney(input.amount)

  if (overdueDays <= 0) {
    return { interest: 0, fine: 0, total: amount }
  }

  const dailyRate = input.interestPercentMonth / 100 / 30
  const interest = roundMoney(amount * dailyRate * overdueDays)
  const fine = roundMoney(amount * (input.finePercent / 100))
  const total = roundMoney(amount + interest + fine)

  return { interest, fine, total }
}

export function sum(values: number[]): number {
  return roundMoney(values.reduce((acc, value) => acc + (value || 0), 0))
}
