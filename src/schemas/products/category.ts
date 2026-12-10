import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const categorySchema = z.object({
  id: z.string(),
  parentId: z.string().nullable(),
  name: z.string(),
  description: z.string().nullable(),
  isActive: z.boolean(),
  productCount: z.number(),
  createdAt: z.string(),
})

export type Category = z.infer<typeof categorySchema>

export const categoryInputSchema = z.object({
  parentId: z.string().nullable(),
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome da categoria.")
    .max(120, "O nome deve ter no máximo 120 caracteres."),
  description: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
})

export type CategoryInput = z.infer<typeof categoryInputSchema>

export const categoryResultSchema = resultSchema(categorySchema)

export type CategoryResult = z.infer<typeof categoryResultSchema>

export const listCategoriesResultSchema = resultSchema(categorySchema.array())

export type ListCategoriesResult = z.infer<typeof listCategoriesResultSchema>
