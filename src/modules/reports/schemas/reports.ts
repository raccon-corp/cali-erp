import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const seriesPointSchema = z.object({
  label: z.string(),
  date: z.string(),
  revenue: z.number(),
  count: z.number(),
})

export const salesGroupRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  quantity: z.number(),
  revenue: z.number(),
  cost: z.number(),
  profit: z.number(),
})

export const countGroupRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  count: z.number(),
  revenue: z.number(),
})

export const paymentGroupRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  count: z.number(),
  amount: z.number(),
})

export const profitabilityRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  revenue: z.number(),
  cost: z.number(),
  profit: z.number(),
  marginPercent: z.number(),
})

export const abcItemSchema = z.object({
  id: z.string(),
  sku: z.string(),
  name: z.string(),
  value: z.number(),
  accumulatedValue: z.number(),
  accumulatedPercent: z.number(),
  classification: z.enum(["A", "B", "C"]),
})

export const turnoverItemSchema = z.object({
  id: z.string(),
  sku: z.string(),
  name: z.string(),
  categoryName: z.string().nullable(),
  averageStock: z.number(),
  quantitySold: z.number(),
  turnover: z.number(),
  coverageDays: z.number().nullable(),
})

export const noMovementItemSchema = z.object({
  id: z.string(),
  sku: z.string(),
  name: z.string(),
  categoryName: z.string().nullable(),
  lastMovementDate: z.string().nullable(),
})

export const dreLineSchema = z.object({
  label: z.string(),
  value: z.number(),
  kind: z.enum(["line", "subtotal", "total"]),
})

export const salesReportSchema = z.object({
  summary: z.object({
    revenue: z.number(),
    count: z.number(),
    averageTicket: z.number(),
    quantity: z.number(),
  }),
  byProduct: z.array(salesGroupRowSchema),
  byCategory: z.array(salesGroupRowSchema),
  bySeller: z.array(countGroupRowSchema),
  byCustomer: z.array(countGroupRowSchema),
  byPayment: z.array(paymentGroupRowSchema),
  series: z.array(seriesPointSchema),
})

export const profitabilityReportSchema = z.object({
  summary: z.object({
    revenue: z.number(),
    cost: z.number(),
    profit: z.number(),
    marginPercent: z.number(),
  }),
  byProduct: z.array(profitabilityRowSchema),
  byCategory: z.array(profitabilityRowSchema),
})

export const abcReportSchema = z.object({
  criteria: z.enum(["revenue", "margin"]),
  limitA: z.number(),
  limitB: z.number(),
  items: z.array(abcItemSchema),
})

export const turnoverReportSchema = z.object({
  days: z.number(),
  items: z.array(turnoverItemSchema),
})

export const noMovementReportSchema = z.object({
  items: z.array(noMovementItemSchema),
})

export const dreReportSchema = z.object({
  basis: z.enum(["competence", "cash"]),
  result: z.number(),
  lines: z.array(dreLineSchema),
})

export type SalesReport = z.infer<typeof salesReportSchema>
export type ProfitabilityReport = z.infer<typeof profitabilityReportSchema>
export type AbcReport = z.infer<typeof abcReportSchema>
export type TurnoverReport = z.infer<typeof turnoverReportSchema>
export type NoMovementReport = z.infer<typeof noMovementReportSchema>
export type DreReport = z.infer<typeof dreReportSchema>
export type SeriesPoint = z.infer<typeof seriesPointSchema>
export type SalesGroupRow = z.infer<typeof salesGroupRowSchema>
export type CountGroupRow = z.infer<typeof countGroupRowSchema>
export type PaymentGroupRow = z.infer<typeof paymentGroupRowSchema>
export type ProfitabilityRow = z.infer<typeof profitabilityRowSchema>
export type AbcItem = z.infer<typeof abcItemSchema>
export type TurnoverItem = z.infer<typeof turnoverItemSchema>
export type NoMovementItem = z.infer<typeof noMovementItemSchema>
export type DreLine = z.infer<typeof dreLineSchema>

export const salesReportResultSchema = resultSchema(salesReportSchema)
export const profitabilityReportResultSchema = resultSchema(profitabilityReportSchema)
export const abcReportResultSchema = resultSchema(abcReportSchema)
export const turnoverReportResultSchema = resultSchema(turnoverReportSchema)
export const noMovementReportResultSchema = resultSchema(noMovementReportSchema)
export const dreReportResultSchema = resultSchema(dreReportSchema)
