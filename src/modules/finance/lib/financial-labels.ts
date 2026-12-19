/**
 * Rótulos e metadados de exibição para os enums financeiros.
 * Não usamos `enum`/`namespace` (erasableSyntaxOnly); são uniões e mapas.
 */

export type AccountKind = "cash" | "bank" | "card" | "other"
export type CategoryGroup =
  | "revenue"
  | "deduction"
  | "cost"
  | "expense"
  | "other"
export type FinancialDirection = "in" | "out"
export type FinancialOrigin =
  | "sale"
  | "sale_return"
  | "purchase"
  | "payable"
  | "receivable"
  | "card_settlement"
  | "transfer"
  | "withdrawal"
  | "manual"
  | "adjustment"
  | "opening"
  | "closing"
export type FinancialStatus =
  | "open"
  | "partial"
  | "paid"
  | "overdue"
  | "cancelled"
export type ReceivableKind =
  | "cash"
  | "pix"
  | "debit"
  | "credit"
  | "transfer"
  | "other"

export const ACCOUNT_KIND_LABELS: Record<AccountKind, string> = {
  cash: "Caixa",
  bank: "Banco",
  card: "Cartão",
  other: "Outro",
}

export const CATEGORY_GROUP_LABELS: Record<CategoryGroup, string> = {
  revenue: "Receita",
  deduction: "Dedução",
  cost: "Custo",
  expense: "Despesa",
  other: "Outro",
}

export const DIRECTION_LABELS: Record<FinancialDirection, string> = {
  in: "Entrada",
  out: "Saída",
}

export const ORIGIN_LABELS: Record<FinancialOrigin, string> = {
  sale: "Venda",
  sale_return: "Devolução de venda",
  purchase: "Compra",
  payable: "Conta a pagar",
  receivable: "Conta a receber",
  card_settlement: "Liquidação de cartão",
  transfer: "Transferência",
  withdrawal: "Retirada",
  manual: "Lançamento manual",
  adjustment: "Ajuste",
  opening: "Abertura",
  closing: "Fechamento",
}

export const FINANCIAL_STATUS_LABELS: Record<FinancialStatus, string> = {
  open: "Em aberto",
  partial: "Parcial",
  paid: "Pago",
  overdue: "Vencido",
  cancelled: "Cancelado",
}

export const RECEIVABLE_KIND_LABELS: Record<ReceivableKind, string> = {
  cash: "Dinheiro",
  pix: "Pix",
  debit: "Débito",
  credit: "Crédito",
  transfer: "Transferência",
  other: "Outro",
}

export const ACCOUNT_KINDS: AccountKind[] = ["cash", "bank", "card", "other"]
export const CATEGORY_GROUPS: CategoryGroup[] = [
  "revenue",
  "deduction",
  "cost",
  "expense",
  "other",
]
export const RECEIVABLE_KINDS: ReceivableKind[] = [
  "cash",
  "pix",
  "debit",
  "credit",
  "transfer",
  "other",
]
