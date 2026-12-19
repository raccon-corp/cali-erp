import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const financialAccountSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(["cash", "bank", "card", "other"]),
  bank: z.string().nullable(),
  agency: z.string().nullable(),
  accountNumber: z.string().nullable(),
  pixKey: z.string().nullable(),
  openingBalance: z.number(),
  isActive: z.boolean(),
  sortOrder: z.number(),
})

export type FinancialAccount = z.infer<typeof financialAccountSchema>

export const financialAccountListResultSchema = z.object({
  items: financialAccountSchema.array(),
})

export type FinancialAccountListResult = z.infer<
  typeof financialAccountListResultSchema
>

export const financialAccountInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome da conta.")
    .max(120, "O nome deve ter no máximo 120 caracteres."),
  kind: z.enum(["cash", "bank", "card", "other"]),
  bank: z.string().trim().max(80).nullable().optional(),
  agency: z.string().trim().max(20).nullable().optional(),
  accountNumber: z.string().trim().max(20).nullable().optional(),
  pixKey: z.string().trim().max(140).nullable().optional(),
  openingBalance: z.number(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
})

export type FinancialAccountInput = z.infer<typeof financialAccountInputSchema>

export const updateFinancialAccountInputSchema =
  financialAccountInputSchema.extend({
    id: z.string(),
  })

export type UpdateFinancialAccountInput = z.infer<
  typeof updateFinancialAccountInputSchema
>

export const financialAccountResultSchema = resultSchema(financialAccountSchema)

export const financialAccountListResultResultSchema = resultSchema(
  financialAccountListResultSchema,
)
