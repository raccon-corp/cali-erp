import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const seriesPointSchema = z.object({
  label: z.string(),
  date: z.string(),
  revenue: z.number(),
  profit: z.number(),
})

export const stockAlertSchema = z.object({
  variantId: z.string(),
  productName: z.string(),
  sku: z.string(),
  quantity: z.number(),
  minStock: z.number(),
})

export const payableAlertSchema = z.object({
  id: z.string(),
  code: z.string(),
  description: z.string().nullable(),
  dueDate: z.string(),
  amount: z.number(),
  overdueDays: z.number(),
})

export const receivableAlertSchema = z.object({
  id: z.string(),
  code: z.string(),
  customerName: z.string().nullable(),
  dueDate: z.string(),
  amount: z.number(),
  overdueDays: z.number(),
})

export const cardReceivableAlertSchema = z.object({
  id: z.string(),
  code: z.string(),
  customerName: z.string().nullable(),
  expectedSettlementDate: z.string().nullable(),
  amount: z.number(),
})

export const dashboardDataSchema = z.object({
  period: z.object({
    startDate: z.string().nullable(),
    endDate: z.string().nullable(),
  }),
  sales: z.object({
    revenue: z.number(),
    count: z.number(),
    averageTicket: z.number(),
    profit: z.number(),
    marginPercent: z.number(),
  }),
  financial: z.object({
    totalBalance: z.number(),
    totalReceivable: z.number(),
    totalPayable: z.number(),
    overdueReceivable: z.number(),
    overduePayable: z.number(),
  }),
  stock: z.object({
    totalValue: z.number(),
    belowMinimumCount: z.number(),
    withoutMovementCount: z.number(),
  }),
  series: z.array(seriesPointSchema),
  alerts: z.object({
    belowMinimum: z.array(stockAlertSchema),
    payablesDue: z.array(payableAlertSchema),
    receivablesOverdue: z.array(receivableAlertSchema),
    cardReceivablesPending: z.array(cardReceivableAlertSchema),
  }),
})

export type DashboardData = z.infer<typeof dashboardDataSchema>
export type SeriesPoint = z.infer<typeof seriesPointSchema>
export type StockAlert = z.infer<typeof stockAlertSchema>
export type PayableAlert = z.infer<typeof payableAlertSchema>
export type ReceivableAlert = z.infer<typeof receivableAlertSchema>
export type CardReceivableAlert = z.infer<typeof cardReceivableAlertSchema>

export const dashboardResultSchema = resultSchema(dashboardDataSchema)
