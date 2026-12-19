import type { PaymentMethodKind } from "@/modules/settings/schemas/payment-method"

export const PAYMENT_METHOD_KIND_LABELS: Record<PaymentMethodKind, string> = {
  cash: "Dinheiro",
  pix: "Pix",
  debit: "Débito",
  credit: "Crédito",
  transfer: "Transferência",
  other: "Outro",
}

export const PAYMENT_METHOD_KIND_OPTIONS = (
  Object.keys(PAYMENT_METHOD_KIND_LABELS) as PaymentMethodKind[]
).map((value) => ({
  value,
  label: PAYMENT_METHOD_KIND_LABELS[value],
}))

export function paymentMethodKindLabel(kind: PaymentMethodKind): string {
  return PAYMENT_METHOD_KIND_LABELS[kind] ?? kind
}
