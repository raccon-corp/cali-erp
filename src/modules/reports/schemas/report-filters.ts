import { z } from "zod"

export const reportFiltersSchema = z.object({
  preset: z.enum(["today", "7d", "30d", "month", "custom"]).default("30d"),
  startDate: z.string().nullable().default(null),
  endDate: z.string().nullable().default(null),
  locationId: z.string().nullable().default(null),
})

export const abcSettingsSchema = z.object({
  criteria: z.enum(["revenue", "margin"]).default("revenue"),
  limitA: z.number().positive().default(80),
  limitB: z.number().positive().default(95),
})

export const dreSettingsSchema = z.object({
  basis: z.enum(["competence", "cash"]).default("competence"),
})

export type ReportFilters = z.infer<typeof reportFiltersSchema>
export type AbcSettings = z.infer<typeof abcSettingsSchema>
export type DreSettings = z.infer<typeof dreSettingsSchema>
export type AbcCriteria = AbcSettings["criteria"]
export type DreBasis = DreSettings["basis"]
