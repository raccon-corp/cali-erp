import type { FinancialStatus } from "@/modules/finance/lib/financial-labels"

/**
 * Data atual (local) no formato ISO "YYYY-MM-DD".
 */
export function todayIso(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

/**
 * Dias de atraso de uma data de vencimento (>= 0). Retorna 0 quando a data
 * ainda não passou ou é nula.
 */
export function daysOverdue(dueDate: string | null): number {
  if (!dueDate) {
    return 0
  }

  const due = new Date(`${dueDate.slice(0, 10)}T00:00:00`)
  const today = new Date(`${todayIso()}T00:00:00`)

  if (Number.isNaN(due.getTime())) {
    return 0
  }

  const diff = Math.floor((today.getTime() - due.getTime()) / 86_400_000)

  return diff > 0 ? diff : 0
}

/**
 * Soma dias a uma data ISO (YYYY-MM-DD).
 */
export function addDaysIso(iso: string, days: number): string {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00`)
  date.setDate(date.getDate() + days)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

/**
 * Soma meses a uma data ISO (YYYY-MM-DD), mantendo o dia do mês quando
 * possível.
 */
export function addMonthsIso(iso: string, months: number): string {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00`)
  const day = date.getDate()
  date.setDate(1)
  date.setMonth(date.getMonth() + months)

  const lastDay = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
  ).getDate()
  date.setDate(Math.min(day, lastDay))

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const dayString = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${dayString}`
}

/**
 * Computa o status efetivo considerando vencimento (RN — vencido).
 * Parcelas em aberto/parcial com vencimento passado são exibidas como
 * "overdue" sem persistir o status.
 */
export function effectiveStatus(
  status: FinancialStatus,
  dueDate: string | null,
): FinancialStatus {
  if ((status === "open" || status === "partial") && daysOverdue(dueDate) > 0) {
    return "overdue"
  }

  return status
}
