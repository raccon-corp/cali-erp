import { z } from "zod"

export const stockSummarySchema = z.object({
  totalQuantity: z.number(),
  totalValue: z.number(),
  reservedQuantity: z.number(),
  belowMinimumCount: z.number(),
  activeLocationsCount: z.number(),
})

export type StockSummary = z.infer<typeof stockSummarySchema>
