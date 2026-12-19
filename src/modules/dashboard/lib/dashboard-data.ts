import { roundMoney, roundPercent } from "@/lib/money"
import type { DateRange } from "@/modules/dashboard/lib/period"

export type SaleRow = {
  id: string
  status: string
  sale_date: string
  total: number
  gross_profit: number
}

export type AccountRow = {
  opening_balance: number
}

export type TransactionAmountRow = {
  direction: "in" | "out"
  amount: number
}

export type ReceivableInstallmentRow = {
  due_date: string
  amount: number
  paid_amount: number
  kind: string
  settled_at: string | null
  expected_settlement_date: string | null
  status: string
  receivable_id: string
  receivables: {
    code: string
    customers: { name: string; trade_name: string | null } | null
  } | null
}

export type PayableInstallmentRow = {
  due_date: string
  amount: number
  paid_amount: number
  status: string
  payable_id: string
  payables: { code: string; description: string | null } | null
}

export type VariantStockRow = {
  id: string
  sku: string
  min_stock: number
  is_active: boolean
  products: { name: string } | null
  stock_items: { quantity: number }[]
}

export type SalesSummary = {
  revenue: number
  count: number
  averageTicket: number
  profit: number
  marginPercent: number
}

export type SeriesPoint = {
  label: string
  date: string
  revenue: number
  profit: number
}

export type FinancialPosition = {
  totalBalance: number
  totalReceivable: number
  totalPayable: number
  overdueReceivable: number
  overduePayable: number
}

export type VariantAggregate = {
  variantId: string
  sku: string
  productName: string
  quantity: number
  minStock: number
}

export type StockPosition = {
  totalValue: number
  belowMinimumCount: number
  withoutMovementCount: number
}

export type StockAlert = {
  variantId: string
  productName: string
  sku: string
  quantity: number
  minStock: number
}

export type PayableAlert = {
  id: string
  code: string
  description: string | null
  dueDate: string
  amount: number
  overdueDays: number
}

export type ReceivableAlert = {
  id: string
  code: string
  customerName: string | null
  dueDate: string
  amount: number
  overdueDays: number
}

export type CardReceivableAlert = {
  id: string
  code: string
  customerName: string | null
  expectedSettlementDate: string | null
  amount: number
}

export type Alerts = {
  belowMinimum: StockAlert[]
  payablesDue: PayableAlert[]
  receivablesOverdue: ReceivableAlert[]
  cardReceivablesPending: CardReceivableAlert[]
}

const DAY_MS = 86_400_000

function dateKey(iso: string): string {
  return iso.slice(0, 10)
}

function formatDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

function formatShortDate(iso: string): string {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return iso.slice(0, 10)
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  }).format(date)
}

function signedOverdueDays(dueDate: string, today: string): number {
  const due = new Date(`${dateKey(dueDate)}T00:00:00`).getTime()
  const now = new Date(`${dateKey(today)}T00:00:00`).getTime()

  if (Number.isNaN(due) || Number.isNaN(now)) {
    return 0
  }

  return Math.round((now - due) / DAY_MS)
}

export function summarizeSales(sales: SaleRow[]): SalesSummary {
  const revenue = roundMoney(sales.reduce((acc, sale) => acc + sale.total, 0))
  const profit = roundMoney(
    sales.reduce((acc, sale) => acc + sale.gross_profit, 0),
  )
  const count = sales.length
  const averageTicket = count > 0 ? roundMoney(revenue / count) : 0
  const marginPercent = revenue > 0 ? roundPercent((profit / revenue) * 100) : 0

  return { revenue, count, averageTicket, profit, marginPercent }
}

function sortedUniqueDates(sales: SaleRow[]): string[] {
  return Array.from(new Set(sales.map((sale) => dateKey(sale.sale_date)))).sort()
}

function listDays(range: DateRange, sales: SaleRow[]): string[] {
  if (!range.startDate || !range.endDate) {
    return sortedUniqueDates(sales)
  }

  const start = new Date(`${range.startDate}T00:00:00`)
  const end = new Date(`${range.endDate}T00:00:00`)

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return sortedUniqueDates(sales)
  }

  const diff = Math.min(
    Math.round((end.getTime() - start.getTime()) / DAY_MS),
    366,
  )

  if (diff < 0) {
    return sortedUniqueDates(sales)
  }

  const days: string[] = []

  for (let index = 0; index <= diff; index++) {
    days.push(formatDateKey(new Date(start.getTime() + index * DAY_MS)))
  }

  return days
}

export function computeSeries(sales: SaleRow[], range: DateRange): SeriesPoint[] {
  const byDate = new Map<string, { revenue: number; profit: number }>()

  for (const sale of sales) {
    const key = dateKey(sale.sale_date)
    const current = byDate.get(key) ?? { revenue: 0, profit: 0 }
    current.revenue += sale.total
    current.profit += sale.gross_profit
    byDate.set(key, current)
  }

  return listDays(range, sales).map((date) => {
    const current = byDate.get(date) ?? { revenue: 0, profit: 0 }

    return {
      label: formatShortDate(date),
      date,
      revenue: roundMoney(current.revenue),
      profit: roundMoney(current.profit),
    }
  })
}

export function computeFinancialPosition(
  accounts: AccountRow[],
  transactions: TransactionAmountRow[],
  receivableInstallments: ReceivableInstallmentRow[],
  payableInstallments: PayableInstallmentRow[],
  today: string,
): FinancialPosition {
  const opening = accounts.reduce(
    (acc, account) => acc + (account.opening_balance || 0),
    0,
  )
  const net = transactions.reduce(
    (acc, transaction) =>
      acc + (transaction.direction === "in" ? transaction.amount : -transaction.amount),
    0,
  )

  const openReceivables = receivableInstallments.filter(
    (item) => item.status === "open" || item.status === "partial",
  )
  const openPayables = payableInstallments.filter(
    (item) => item.status === "open" || item.status === "partial",
  )

  const remaining = (item: { amount: number; paid_amount: number }) =>
    item.amount - item.paid_amount

  const totalReceivable = roundMoney(
    openReceivables.reduce((acc, item) => acc + remaining(item), 0),
  )
  const overdueReceivable = roundMoney(
    openReceivables
      .filter((item) => signedOverdueDays(item.due_date, today) > 0)
      .reduce((acc, item) => acc + remaining(item), 0),
  )

  const totalPayable = roundMoney(
    openPayables.reduce((acc, item) => acc + remaining(item), 0),
  )
  const overduePayable = roundMoney(
    openPayables
      .filter((item) => signedOverdueDays(item.due_date, today) > 0)
      .reduce((acc, item) => acc + remaining(item), 0),
  )

  return {
    totalBalance: roundMoney(opening + net),
    totalReceivable,
    totalPayable,
    overdueReceivable,
    overduePayable,
  }
}

export function aggregateVariants(rows: VariantStockRow[]): VariantAggregate[] {
  return rows
    .filter((row) => row.is_active)
    .map((row) => ({
      variantId: row.id,
      sku: row.sku,
      productName: row.products?.name ?? "—",
      quantity: (row.stock_items ?? []).reduce(
        (acc, item) => acc + item.quantity,
        0,
      ),
      minStock: row.min_stock,
    }))
}

export function computeStockPosition(
  totalValue: number,
  variants: VariantAggregate[],
  movementVariantIds: Set<string> | null,
): StockPosition {
  const belowMinimumCount = variants.filter(
    (variant) => variant.minStock > 0 && variant.quantity < variant.minStock,
  ).length

  const withoutMovementCount =
    movementVariantIds === null
      ? 0
      : variants.filter((variant) => !movementVariantIds.has(variant.variantId))
          .length

  return {
    totalValue: roundMoney(totalValue),
    belowMinimumCount,
    withoutMovementCount,
  }
}

export function computeAlerts(
  variants: VariantAggregate[],
  payableInstallments: PayableInstallmentRow[],
  receivableInstallments: ReceivableInstallmentRow[],
  today: string,
): Alerts {
  const belowMinimum = variants
    .filter((variant) => variant.minStock > 0 && variant.quantity < variant.minStock)
    .sort((a, b) => a.quantity / a.minStock - b.quantity / b.minStock)
    .slice(0, 8)
    .map((variant) => ({
      variantId: variant.variantId,
      productName: variant.productName,
      sku: variant.sku,
      quantity: variant.quantity,
      minStock: variant.minStock,
    }))

  const openPayables = payableInstallments.filter(
    (item) => item.status === "open" || item.status === "partial",
  )
  const payablesDue = openPayables
    .map((item) => ({
      id: item.payable_id,
      code: item.payables?.code ?? "—",
      description: item.payables?.description ?? null,
      dueDate: dateKey(item.due_date),
      amount: roundMoney(item.amount - item.paid_amount),
      overdueDays: signedOverdueDays(item.due_date, today),
    }))
    .filter((item) => item.amount > 0 && item.overdueDays >= -7)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 8)

  const receivablesOverdue = receivableInstallments
    .filter((item) => item.status === "open" || item.status === "partial")
    .map((item) => ({
      id: item.receivable_id,
      code: item.receivables?.code ?? "—",
      customerName:
        item.receivables?.customers?.trade_name ??
        item.receivables?.customers?.name ??
        null,
      dueDate: dateKey(item.due_date),
      amount: roundMoney(item.amount - item.paid_amount),
      overdueDays: signedOverdueDays(item.due_date, today),
    }))
    .filter((item) => item.amount > 0 && item.overdueDays > 0)
    .sort((a, b) => b.overdueDays - a.overdueDays)
    .slice(0, 8)

  const cardReceivablesPending = receivableInstallments
    .filter(
      (item) =>
        (item.status === "open" || item.status === "partial") &&
        (item.kind === "credit" || item.kind === "debit") &&
        item.settled_at === null,
    )
    .sort((a, b) => a.due_date.localeCompare(b.due_date))
    .slice(0, 8)
    .map((item) => ({
      id: item.receivable_id,
      code: item.receivables?.code ?? "—",
      customerName:
        item.receivables?.customers?.trade_name ??
        item.receivables?.customers?.name ??
        null,
      expectedSettlementDate: item.expected_settlement_date
        ? dateKey(item.expected_settlement_date)
        : null,
      amount: roundMoney(item.amount - item.paid_amount),
    }))

  return {
    belowMinimum,
    payablesDue,
    receivablesOverdue,
    cardReceivablesPending,
  }
}
