import { z } from "zod"

import type { PeriodPreset } from "@/modules/dashboard/lib/period"

export const dashboardFiltersSchema = z.object({
  preset: z.enum(["today", "7d", "30d", "month", "custom"]).default("30d"),
  startDate: z.string().nullable().default(null),
  endDate: z.string().nullable().default(null),
  locationId: z.string().nullable().default(null),
})

export type DashboardFilters = z.infer<typeof dashboardFiltersSchema>

export type DashboardPreset = PeriodPreset
