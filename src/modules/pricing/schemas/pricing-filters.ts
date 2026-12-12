import { z } from "zod"

export const pricingStatusSchema = z.enum([
  "all",
  "sem_preco",
  "abaixo_minimo",
  "inativo",
])

export type PricingStatus = z.infer<typeof pricingStatusSchema>

export const pricingFiltersSchema = z.object({
  search: z.string().default(""),
  categoryId: z.string().nullable().default(null),
  status: pricingStatusSchema.default("all"),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).default(20),
})

export type PricingFilters = z.infer<typeof pricingFiltersSchema>
