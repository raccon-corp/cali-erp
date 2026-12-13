import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const stockLocationKindSchema = z.enum(["store", "warehouse", "other"])

export type StockLocationKind = z.infer<typeof stockLocationKindSchema>

export const stockLocationSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: stockLocationKindSchema,
  address: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.string(),
})

export type StockLocation = z.infer<typeof stockLocationSchema>

export const stockLocationInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome do local.")
    .max(120, "O nome deve ter no máximo 120 caracteres."),
  kind: stockLocationKindSchema,
  address: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
})

export type StockLocationInput = z.infer<typeof stockLocationInputSchema>

export const updateStockLocationInputSchema = stockLocationInputSchema.extend({
  id: z.string(),
})

export type UpdateStockLocationInput = z.infer<
  typeof updateStockLocationInputSchema
>

export const stockLocationListResultSchema = resultSchema(
  stockLocationSchema.array(),
)

export type StockLocationListResult = z.infer<
  typeof stockLocationListResultSchema
>

export const stockLocationResultSchema = resultSchema(stockLocationSchema)

export type StockLocationResult = z.infer<typeof stockLocationResultSchema>
