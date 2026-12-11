import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const productSupplierLinkSchema = z.object({
  id: z.string(),
  variantId: z.string(),
  supplierId: z.string(),
  supplierName: z.string().nullable(),
  supplierSku: z.string().nullable(),
  lastCost: z.number().nullable(),
  leadTimeDays: z.number().nullable(),
  isPreferred: z.boolean(),
  createdAt: z.string(),
})

export type ProductSupplierLink = z.infer<typeof productSupplierLinkSchema>

export const linkSupplierInputSchema = z.object({
  variantId: z.string(),
  supplierId: z.string(),
  supplierSku: z.string().nullable().optional(),
  lastCost: z
    .number()
    .finite("Informe um valor numérico válido.")
    .nonnegative("O último custo não pode ser negativo.")
    .nullable()
    .optional(),
  leadTimeDays: z
    .number()
    .int("O lead time deve ser um número inteiro de dias.")
    .finite("Informe um valor numérico válido.")
    .nonnegative("O lead time não pode ser negativo.")
    .nullable()
    .optional(),
  isPreferred: z.boolean().optional(),
})

export type LinkSupplierInput = z.infer<typeof linkSupplierInputSchema>

export const supplierSchema = z.object({
  id: z.string(),
  legalName: z.string(),
  tradeName: z.string().nullable(),
  document: z.string().nullable(),
  isActive: z.boolean(),
})

export type Supplier = z.infer<typeof supplierSchema>

export const listProductSuppliersResultSchema = resultSchema(
  productSupplierLinkSchema.array(),
)

export type ListProductSuppliersResult = z.infer<
  typeof listProductSuppliersResultSchema
>

export const listSuppliersResultSchema = resultSchema(supplierSchema.array())

export type ListSuppliersResult = z.infer<typeof listSuppliersResultSchema>
