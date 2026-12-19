import { roundMoney } from "@/lib/money"
import type { CustomerPurchase } from "@/modules/customers/schemas/customer"
import type { CustomerIndicators } from "@/modules/customers/schemas/customer"

/**
 * Calcula os indicadores do cliente a partir do histórico de compras.
 * Só considera vendas que geraram receita (confirmadas ou com devolução parcial).
 */
export function computeCustomerIndicators(
  purchases: CustomerPurchase[],
): CustomerIndicators {
  const billable = purchases.filter(
    (purchase) =>
      purchase.status === "confirmed" ||
      purchase.status === "returned" ||
      purchase.status === "partially_returned",
  )

  const totalSpent = roundMoney(
    billable.reduce((acc, purchase) => acc + purchase.total, 0),
  )

  const purchasesCount = billable.length

  const averageTicket =
    purchasesCount > 0 ? roundMoney(totalSpent / purchasesCount) : 0

  const sorted = [...billable].sort((a, b) =>
    b.saleDate.localeCompare(a.saleDate),
  )

  return {
    totalSpent,
    purchasesCount,
    averageTicket,
    lastPurchaseAt: sorted[0]?.saleDate ?? null,
  }
}
