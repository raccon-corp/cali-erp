import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const financialCategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  group: z.enum(["revenue", "deduction", "cost", "expense", "other"]),
  isActive: z.boolean(),
})

export type FinancialCategory = z.infer<typeof financialCategorySchema>

export const financialCategoryListResultSchema = z.object({
  items: financialCategorySchema.array(),
})

export type FinancialCategoryListResult = z.infer<
  typeof financialCategoryListResultSchema
>

export const financialCategoryListResultResultSchema = resultSchema(
  financialCategoryListResultSchema,
)
