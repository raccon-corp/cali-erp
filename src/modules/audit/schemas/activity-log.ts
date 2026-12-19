import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const activityLogSchema = z.object({
  id: z.string(),
  userId: z.string().nullable(),
  action: z.string(),
  module: z.string(),
  entity: z.string(),
  entityId: z.string().nullable(),
  description: z.string().nullable(),
  createdAt: z.string(),
})

export type ActivityLog = z.infer<typeof activityLogSchema>

export const activityLogFiltersSchema = z.object({
  module: z.string().trim().optional(),
  entity: z.string().trim().optional(),
  action: z.string().trim().optional(),
  description: z.string().trim().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
})

export type ActivityLogFilters = z.infer<typeof activityLogFiltersSchema>

export const activityLogPageSchema = z.object({
  items: activityLogSchema.array(),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
})

export type ActivityLogPage = z.infer<typeof activityLogPageSchema>

export const activityLogPageResultSchema = resultSchema(activityLogPageSchema)

export type ActivityLogPageResult = z.infer<typeof activityLogPageResultSchema>
