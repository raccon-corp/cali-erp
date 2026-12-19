export type PeriodPreset = "today" | "7d" | "30d" | "month" | "custom"

export type PeriodFilter = {
  preset: PeriodPreset
  startDate: string | null
  endDate: string | null
}

export type DateRange = {
  startDate: string | null
  endDate: string | null
}

export function toDateInput(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

export function todayInput(): string {
  return toDateInput(new Date())
}

export function addDays(input: string, days: number): string {
  const date = new Date(`${input.slice(0, 10)}T00:00:00`)
  date.setDate(date.getDate() + days)

  return toDateInput(date)
}

export function monthStartInput(): string {
  const now = new Date()

  return toDateInput(new Date(now.getFullYear(), now.getMonth(), 1))
}

export function resolvePeriod(filter: PeriodFilter): DateRange {
  const today = todayInput()

  switch (filter.preset) {
    case "today":
      return { startDate: today, endDate: today }
    case "7d":
      return { startDate: addDays(today, -6), endDate: today }
    case "30d":
      return { startDate: addDays(today, -29), endDate: today }
    case "month":
      return { startDate: monthStartInput(), endDate: today }
    case "custom":
      return {
        startDate: filter.startDate || null,
        endDate: filter.endDate || null,
      }
  }
}

export function daysInRange(range: DateRange): number {
  if (!range.startDate || !range.endDate) {
    return 0
  }

  const start = new Date(`${range.startDate.slice(0, 10)}T00:00:00`)
  const end = new Date(`${range.endDate.slice(0, 10)}T00:00:00`)

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 0
  }

  const diff = Math.round((end.getTime() - start.getTime()) / 86_400_000)

  return Math.max(1, diff + 1)
}
