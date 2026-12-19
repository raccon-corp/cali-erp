import { roundMoney, splitInstallments } from "@/lib/money"
import type { PaymentMethodOption } from "@/modules/sales/repositories/sales-support-repository"

export type PdvPaymentDraft = {
  key: string
  paymentMethodId: string | null
  kind: "cash" | "pix" | "debit" | "credit" | "transfer" | "other"
  methodName: string
  amount: number
  installments: number
  feePercent: number
  maxInstallments: number
}

/**
 * Retorna a taxa aplicável a um método para um número de parcelas,
 * considerando as faixas (`payment_method_fee_tiers`). Sem faixa, usa a taxa base.
 */
export function feePercentFor(
  method: PaymentMethodOption,
  installments: number,
): number {
  const tier = method.tiers.find(
    (item) =>
      installments >= item.minInstallments &&
      (item.maxInstallments == null || installments <= item.maxInstallments),
  )

  return tier ? tier.feePercent : method.feePercent
}

export function paymentFeeAmount(amount: number, feePercent: number): number {
  return roundMoney((amount * feePercent) / 100)
}

export function paymentNetAmount(amount: number, feePercent: number): number {
  return roundMoney(amount - paymentFeeAmount(amount, feePercent))
}

export function paymentsTotal(payments: PdvPaymentDraft[]): number {
  return roundMoney(payments.reduce((acc, payment) => acc + payment.amount, 0))
}

export function paymentsRemaining(
  payments: PdvPaymentDraft[],
  total: number,
): number {
  return roundMoney(total - paymentsTotal(payments))
}

export type ReceivableInstallmentDraft = {
  number: number
  kind: string
  dueDate: string
  amount: number
  feePercent: number
  feeAmount: number
  netAmount: number
}

/**
 * Gera as parcelas de contas a receber para um pagamento a prazo.
 * A primeira parcela vence em 30 dias; as demais a cada 30 dias.
 */
export function buildReceivableInstallments(input: {
  amount: number
  installments: number
  feePercent: number
  kind: string
}): ReceivableInstallmentDraft[] {
  const split = splitInstallments(input.amount, input.installments)

  return split.values.map((value, index) => {
    const dueDate = new Date()
    dueDate.setDate(dueDate.getDate() + 30 * (index + 1))

    return {
      number: index + 1,
      kind: input.kind,
      dueDate: dueDate.toISOString().slice(0, 10),
      amount: value,
      feePercent: input.feePercent,
      feeAmount: roundMoney((value * input.feePercent) / 100),
      netAmount: roundMoney(value - (value * input.feePercent) / 100),
    }
  })
}
