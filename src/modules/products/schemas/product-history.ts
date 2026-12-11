import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const productHistoryEntrySchema = z.object({
  id: z.string(),
  type: z.enum(["created", "updated", "price_change", "stock_movement"]),
  title: z.string(),
  description: z.string().nullable(),
  createdAt: z.string(),
})

export type ProductHistoryEntry = z.infer<typeof productHistoryEntrySchema>

export const productHistoryResultSchema = resultSchema(
  productHistoryEntrySchema.array(),
)

export type ProductHistoryResult = z.infer<typeof productHistoryResultSchema>
