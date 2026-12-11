import { z } from "zod"

export const productFiltersSchema = z.object({
  search: z.string().default(""),
  categoryId: z.string().nullable().default(null),
  status: z.enum(["all", "active", "inactive"]).default("all"),
  belowMinimum: z.boolean().default(false),
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().positive().default(20),
})

export type ProductFilters = z.infer<typeof productFiltersSchema>
