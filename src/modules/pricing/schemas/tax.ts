import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const taxSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.string().nullable(),
  rate: z.number(),
  isPercentage: z.boolean(),
  isActive: z.boolean(),
  createdAt: z.string(),
})

export type Tax = z.infer<typeof taxSchema>

export const taxInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome do imposto.")
    .max(100, "O nome deve ter no máximo 100 caracteres."),
  kind: z
    .string()
    .trim()
    .max(50, "O tipo deve ter no máximo 50 caracteres.")
    .nullable()
    .optional(),
  rate: z
    .number()
    .finite("Informe uma alíquota válida.")
    .nonnegative("A alíquota não pode ser negativa.")
    .max(100, "A alíquota deve ser menor que 100."),
  isActive: z.boolean().optional(),
})

export type TaxInput = z.infer<typeof taxInputSchema>

export const updateTaxInputSchema = taxInputSchema.extend({
  id: z.string(),
})

export type UpdateTaxInput = z.infer<typeof updateTaxInputSchema>

export const taxResultSchema = resultSchema(taxSchema)

export type TaxResult = z.infer<typeof taxResultSchema>

export const listTaxesResultSchema = resultSchema(taxSchema.array())

export type ListTaxesResult = z.infer<typeof listTaxesResultSchema>
