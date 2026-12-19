import { roundMoney, roundPercent, roundQuantity } from "@/lib/money"
import type { DateRange } from "@/modules/reports/lib/period"
import type { AbcCriteria, DreBasis } from "@/modules/reports/schemas/report-filters"
import type {
  AbcReport,
  CountGroupRow,
  DreLine,
  DreReport,
  NoMovementReport,
  PaymentGroupRow,
  ProfitabilityReport,
  SalesGroupRow,
  SalesReport,
  SeriesPoint,
  TurnoverItem,
  TurnoverReport,
} from "@/modules/reports/schemas/reports"

export type RawSale = {
  id: string
  status: string
  sale_date: string
  subtotal: number
  discount_amount: number
  total: number
  cost_total: number
  gross_profit: number
  customer_id: string | null
  seller_id: string | null
  location_id: string | null
  customers: { name: string; trade_name: string | null } | null
}

export type RawSaleItem = {
  sale_id: string
  item_type: string
  variant_id: string | null
  kit_id: string | null
  quantity: number
  unit_price: number
  discount_amount: number
  total: number
  cost_total: number
  sale: {
    status: string
    sale_date: string
    customer_id: string | null
    seller_id: string | null
    location_id: string | null
    customers: { name: string; trade_name: string | null } | null
  } | null
  product_variants: {
    sku: string
    product_id: string
    products: {
      name: string
      category_id: string | null
      product_categories: { name: string } | null
    } | null
  } | null
  kits: { name: string } | null
}

export type RawSalePayment = {
  sale_id: string
  payment_method_id: string | null
  amount: number
  fee_amount: number
  installments: number
  payment_methods: { name: string } | null
}

export type RawSaleReturn = {
  refund_amount: number
  returned_at: string
}

export type RawTransaction = {
  direction: "in" | "out"
  amount: number
  settled_at: string
  competence_date: string | null
  financial_categories: { group: string; name: string } | null
}

export type RawVariant = {
  id: string
  sku: string
  min_stock: number
  is_active: boolean
  product_id: string
  products: {
    name: string
    category_id: string | null
    product_categories: { name: string } | null
  } | null
  stock_items: { quantity: number }[]
}

export type RawMovement = {
  variant_id: string
  movement_date: string
  location_id: string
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

function inRange(iso: string, range: DateRange): boolean {
  const key = dateKey(iso)

  if (range.startDate && key < range.startDate) {
    return false
  }
  if (range.endDate && key > range.endDate) {
    return false
  }

  return true
}

function sortedUniqueDates(dates: string[]): string[] {
  return Array.from(new Set(dates)).sort()
}

function listDays(range: DateRange, saleDates: string[]): string[] {
  if (!range.startDate || !range.endDate) {
    return sortedUniqueDates(saleDates)
  }

  const start = new Date(`${range.startDate}T00:00:00`)
  const end = new Date(`${range.endDate}T00:00:00`)

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return sortedUniqueDates(saleDates)
  }

  const diff = Math.min(
    Math.round((end.getTime() - start.getTime()) / DAY_MS),
    366,
  )

  if (diff < 0) {
    return sortedUniqueDates(saleDates)
  }

  const days: string[] = []

  for (let index = 0; index <= diff; index++) {
    days.push(formatDateKey(new Date(start.getTime() + index * DAY_MS)))
  }

  return days
}

type NormalizedSoldItem = {
  groupKey: string
  name: string
  categoryName: string | null
  quantity: number
  revenue: number
  cost: number
  profit: number
  variantId: string | null
}

function normalizeSoldItems(items: RawSaleItem[]): NormalizedSoldItem[] {
  const normalized: NormalizedSoldItem[] = []

  for (const item of items) {
    if (!item.sale || item.sale.status === "cancelled") {
      continue
    }

    if (item.item_type === "kit") {
      normalized.push({
        groupKey: `kit:${item.kit_id ?? "unknown"}`,
        name: item.kits?.name ?? "Kit",
        categoryName: null,
        quantity: item.quantity,
        revenue: item.total,
        cost: item.cost_total,
        profit: item.total - item.cost_total,
        variantId: null,
      })
      continue
    }

    const variant = item.product_variants

    normalized.push({
      groupKey: `product:${variant?.product_id ?? item.variant_id ?? "unknown"}`,
      name: variant?.products?.name ?? "Produto",
      categoryName: variant?.products?.product_categories?.name ?? null,
      quantity: item.quantity,
      revenue: item.total,
      cost: item.cost_total,
      profit: item.total - item.cost_total,
      variantId: item.variant_id,
    })
  }

  return normalized
}

function groupByProduct(items: NormalizedSoldItem[]): SalesGroupRow[] {
  const map = new Map<string, SalesGroupRow>()

  for (const item of items) {
    const existing = map.get(item.groupKey)

    if (existing) {
      existing.quantity += item.quantity
      existing.revenue += item.revenue
      existing.cost += item.cost
      existing.profit += item.profit
      continue
    }

    map.set(item.groupKey, {
      id: item.groupKey,
      name: item.name,
      quantity: item.quantity,
      revenue: item.revenue,
      cost: item.cost,
      profit: item.profit,
    })
  }

  return Array.from(map.values())
    .map((row) => ({
      id: row.id,
      name: row.name,
      quantity: roundQuantity(row.quantity),
      revenue: roundMoney(row.revenue),
      cost: roundMoney(row.cost),
      profit: roundMoney(row.profit),
    }))
    .sort((a, b) => b.revenue - a.revenue)
}

function groupByCategory(items: NormalizedSoldItem[]): SalesGroupRow[] {
  const map = new Map<string, SalesGroupRow>()

  for (const item of items) {
    const key = item.categoryName ?? "Sem categoria"
    const name = item.categoryName ?? "Sem categoria"
    const existing = map.get(key)

    if (existing) {
      existing.quantity += item.quantity
      existing.revenue += item.revenue
      existing.cost += item.cost
      existing.profit += item.profit
      continue
    }

    map.set(key, {
      id: key,
      name,
      quantity: item.quantity,
      revenue: item.revenue,
      cost: item.cost,
      profit: item.profit,
    })
  }

  return Array.from(map.values())
    .map((row) => ({
      id: row.id,
      name: row.name,
      quantity: roundQuantity(row.quantity),
      revenue: roundMoney(row.revenue),
      cost: roundMoney(row.cost),
      profit: roundMoney(row.profit),
    }))
    .sort((a, b) => b.revenue - a.revenue)
}

function groupBySeller(sales: RawSale[]): CountGroupRow[] {
  const map = new Map<string, { count: number; revenue: number }>()

  for (const sale of sales) {
    const key = sale.seller_id ?? "none"
    const existing = map.get(key) ?? { count: 0, revenue: 0 }
    existing.count += 1
    existing.revenue += sale.total
    map.set(key, existing)
  }

  return Array.from(map.entries())
    .map(([id, value]) => ({
      id,
      name: id === "none" ? "Não informado" : id,
      count: value.count,
      revenue: roundMoney(value.revenue),
    }))
    .sort((a, b) => b.revenue - a.revenue)
}

function groupByCustomer(sales: RawSale[]): CountGroupRow[] {
  const map = new Map<string, { count: number; revenue: number; name: string }>()

  for (const sale of sales) {
    const key = sale.customer_id ?? "none"
    const name =
      sale.customers?.trade_name ??
      sale.customers?.name ??
      (key === "none" ? "Não informado" : key)
    const existing = map.get(key) ?? { count: 0, revenue: 0, name }
    existing.count += 1
    existing.revenue += sale.total
    map.set(key, existing)
  }

  return Array.from(map.entries())
    .map(([id, value]) => ({
      id,
      name: value.name,
      count: value.count,
      revenue: roundMoney(value.revenue),
    }))
    .sort((a, b) => b.revenue - a.revenue)
}

function groupByPayment(payments: RawSalePayment[]): PaymentGroupRow[] {
  const map = new Map<string, { count: number; amount: number; name: string }>()

  for (const payment of payments) {
    const id = payment.payment_method_id ?? "none"
    const name = payment.payment_methods?.name ?? "Não informado"
    const existing = map.get(id) ?? { count: 0, amount: 0, name }
    existing.count += 1
    existing.amount += payment.amount
    map.set(id, existing)
  }

  return Array.from(map.entries())
    .map(([id, value]) => ({
      id,
      name: value.name,
      count: value.count,
      amount: roundMoney(value.amount),
    }))
    .sort((a, b) => b.amount - a.amount)
}

function computeSalesSeries(sales: RawSale[], range: DateRange): SeriesPoint[] {
  const byDate = new Map<string, { revenue: number; count: number }>()

  for (const sale of sales) {
    const key = dateKey(sale.sale_date)
    const current = byDate.get(key) ?? { revenue: 0, count: 0 }
    current.revenue += sale.total
    current.count += 1
    byDate.set(key, current)
  }

  const saleDates = sales.map((sale) => dateKey(sale.sale_date))

  return listDays(range, saleDates).map((date) => {
    const current = byDate.get(date) ?? { revenue: 0, count: 0 }

    return {
      label: formatShortDate(date),
      date,
      revenue: roundMoney(current.revenue),
      count: current.count,
    }
  })
}

export function buildSalesReport(
  sales: RawSale[],
  items: RawSaleItem[],
  payments: RawSalePayment[],
  range: DateRange,
): SalesReport {
  const normalized = normalizeSoldItems(items)

  const revenue = roundMoney(sales.reduce((acc, sale) => acc + sale.total, 0))
  const count = sales.length
  const quantity = roundQuantity(
    normalized.reduce((acc, item) => acc + item.quantity, 0),
  )
  const averageTicket = count > 0 ? roundMoney(revenue / count) : 0

  return {
    summary: { revenue, count, averageTicket, quantity },
    byProduct: groupByProduct(normalized),
    byCategory: groupByCategory(normalized),
    bySeller: groupBySeller(sales),
    byCustomer: groupByCustomer(sales),
    byPayment: groupByPayment(payments),
    series: computeSalesSeries(sales, range),
  }
}

function marginPercent(revenue: number, cost: number): number {
  return revenue > 0 ? roundPercent(((revenue - cost) / revenue) * 100) : 0
}

export function buildProfitabilityReport(
  items: RawSaleItem[],
): ProfitabilityReport {
  const normalized = normalizeSoldItems(items)

  const byProduct = groupByProduct(normalized).map((row) => ({
    id: row.id,
    name: row.name,
    revenue: row.revenue,
    cost: row.cost,
    profit: row.profit,
    marginPercent: marginPercent(row.revenue, row.cost),
  }))

  const byCategory = groupByCategory(normalized).map((row) => ({
    id: row.id,
    name: row.name,
    revenue: row.revenue,
    cost: row.cost,
    profit: row.profit,
    marginPercent: marginPercent(row.revenue, row.cost),
  }))

  const revenue = roundMoney(
    normalized.reduce((acc, item) => acc + item.revenue, 0),
  )
  const cost = roundMoney(
    normalized.reduce((acc, item) => acc + item.cost, 0),
  )
  const profit = roundMoney(revenue - cost)

  return {
    summary: {
      revenue,
      cost,
      profit,
      marginPercent: marginPercent(revenue, cost),
    },
    byProduct,
    byCategory,
  }
}

export function buildAbcReport(
  items: RawSaleItem[],
  criteria: AbcCriteria,
  limitA: number,
  limitB: number,
): AbcReport {
  const map = new Map<
    string,
    { id: string; sku: string; name: string; revenue: number; profit: number }
  >()

  for (const item of items) {
    if (!item.sale || item.sale.status === "cancelled") {
      continue
    }
    if (item.item_type !== "variant" || !item.variant_id) {
      continue
    }

    const variant = item.product_variants
    const id = item.variant_id
    const existing = map.get(id) ?? {
      id,
      sku: variant?.sku ?? "—",
      name: variant?.products?.name ?? "Produto",
      revenue: 0,
      profit: 0,
    }

    existing.revenue += item.total
    existing.profit += item.total - item.cost_total
    map.set(id, existing)
  }

  const valueOf = (row: { revenue: number; profit: number }) =>
    criteria === "revenue" ? row.revenue : row.profit

  const sorted = Array.from(map.values())
    .filter((row) => valueOf(row) > 0)
    .sort((a, b) => valueOf(b) - valueOf(a))

  const total = sorted.reduce((acc, row) => acc + valueOf(row), 0)

  let accumulated = 0

  const itemsResult = sorted.map((row) => {
    accumulated += valueOf(row)
    const accumulatedPercent = total > 0 ? (accumulated / total) * 100 : 0
    const classification: "A" | "B" | "C" =
      accumulatedPercent <= limitA
        ? "A"
        : accumulatedPercent <= limitB
          ? "B"
          : "C"

    return {
      id: row.id,
      sku: row.sku,
      name: row.name,
      value: roundMoney(valueOf(row)),
      accumulatedValue: roundMoney(accumulated),
      accumulatedPercent: roundPercent(accumulatedPercent),
      classification,
    }
  })

  return { criteria, limitA, limitB, items: itemsResult }
}

export function buildTurnoverReport(
  items: RawSaleItem[],
  variants: RawVariant[],
  range: DateRange,
): TurnoverReport {
  const days = Math.max(1, range.startDate && range.endDate
    ? Math.round(
        (new Date(`${range.endDate}T00:00:00`).getTime() -
          new Date(`${range.startDate}T00:00:00`).getTime()) /
          DAY_MS,
      ) + 1
    : 1)

  const soldQuantity = new Map<string, number>()

  for (const item of items) {
    if (!item.sale || item.sale.status === "cancelled") {
      continue
    }
    if (item.item_type !== "variant" || !item.variant_id) {
      continue
    }

    soldQuantity.set(
      item.variant_id,
      (soldQuantity.get(item.variant_id) ?? 0) + item.quantity,
    )
  }

  const rows: TurnoverItem[] = variants
    .filter((variant) => variant.is_active)
    .map((variant) => {
      const stock = (variant.stock_items ?? []).reduce(
        (acc, item) => acc + item.quantity,
        0,
      )
      const quantitySold = soldQuantity.get(variant.id) ?? 0
      const turnover = stock > 0 ? quantitySold / stock : 0
      const coverageDays =
        quantitySold > 0 && stock > 0 ? (stock / quantitySold) * days : null

      return {
        id: variant.id,
        sku: variant.sku,
        name: variant.products?.name ?? "Produto",
        categoryName: variant.products?.product_categories?.name ?? null,
        averageStock: roundQuantity(stock),
        quantitySold: roundQuantity(quantitySold),
        turnover: roundQuantity(turnover),
        coverageDays:
          coverageDays === null ? null : Math.max(0, Math.round(coverageDays)),
      }
    })
    .sort((a, b) => b.quantitySold - a.quantitySold)

  return { days, items: rows }
}

export function buildNoMovementReport(
  items: RawSaleItem[],
  variants: RawVariant[],
  movements: RawMovement[],
  range: DateRange,
): NoMovementReport {
  const soldIds = new Set<string>()
  for (const item of items) {
    if (item.variant_id) {
      soldIds.add(item.variant_id)
    }
  }

  const lastMovement = new Map<string, string>()
  const movedInPeriod = new Set<string>()

  for (const movement of movements) {
    const existing = lastMovement.get(movement.variant_id)
    if (!existing || movement.movement_date > existing) {
      lastMovement.set(movement.variant_id, movement.movement_date)
    }
    if (inRange(movement.movement_date, range)) {
      movedInPeriod.add(movement.variant_id)
    }
  }

  const rows = variants
    .filter((variant) => variant.is_active)
    .filter((variant) => !soldIds.has(variant.id) && !movedInPeriod.has(variant.id))
    .map((variant) => {
      const last = lastMovement.get(variant.id)

      return {
        id: variant.id,
        sku: variant.sku,
        name: variant.products?.name ?? "Produto",
        categoryName: variant.products?.product_categories?.name ?? null,
        lastMovementDate: last ? dateKey(last) : null,
      }
    })
    .sort((a, b) => (a.lastMovementDate ?? "").localeCompare(b.lastMovementDate ?? ""))

  return { items: rows }
}

function effectiveDate(
  transaction: RawTransaction,
  basis: DreBasis,
): string {
  if (basis === "cash") {
    return transaction.settled_at
  }

  return transaction.competence_date ?? transaction.settled_at
}

export function buildDreReport(
  sales: RawSale[],
  returns: RawSaleReturn[],
  payments: RawSalePayment[],
  transactions: RawTransaction[],
  basis: DreBasis,
  range: DateRange,
): DreReport {
  const subtotal = roundMoney(
    sales.reduce((acc, sale) => acc + sale.subtotal, 0),
  )
  const refunds = roundMoney(
    returns.reduce((acc, item) => acc + item.refund_amount, 0),
  )
  const discounts = roundMoney(
    sales.reduce((acc, sale) => acc + sale.discount_amount, 0),
  )
  const fees = roundMoney(
    payments.reduce((acc, payment) => acc + payment.fee_amount, 0),
  )
  const cost = roundMoney(
    sales.reduce((acc, sale) => acc + sale.cost_total, 0),
  )
  const expenses = roundMoney(
    transactions
      .filter(
        (transaction) =>
          transaction.direction === "out" &&
          transaction.financial_categories?.group === "expense",
      )
      .filter((transaction) => inRange(effectiveDate(transaction, basis), range))
      .reduce((acc, transaction) => acc + transaction.amount, 0),
  )

  const netRevenue = roundMoney(subtotal - refunds - discounts - fees)
  const gross = roundMoney(netRevenue - cost)
  const result = roundMoney(gross - expenses)

  const lines: DreLine[] = [
    { label: "Receita operacional bruta", value: subtotal, kind: "line" },
    { label: "Devoluções", value: -refunds, kind: "line" },
    { label: "Descontos concedidos", value: -discounts, kind: "line" },
    { label: "Taxas de cartão", value: -fees, kind: "line" },
    { label: "Receita líquida", value: netRevenue, kind: "subtotal" },
    { label: "Custo das mercadorias vendidas", value: -cost, kind: "line" },
    { label: "Resultado bruto", value: gross, kind: "subtotal" },
    { label: "Despesas operacionais", value: -expenses, kind: "line" },
    { label: "Resultado do período", value: result, kind: "total" },
  ]

  return { basis, result, lines }
}
