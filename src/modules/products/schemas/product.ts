import { z } from "zod"

import { resultSchema } from "@/lib/result"
import { productImageSchema } from "@/modules/products/schemas/product-image"
import { productSupplierLinkSchema } from "@/modules/products/schemas/product-supplier"
import { variantInputSchema, variantSchema } from "@/modules/products/schemas/variant"

export const productListItemSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  brand: z.string().nullable(),
  unit: z.string(),
  categoryId: z.string().nullable(),
  categoryName: z.string().nullable(),
  isActive: z.boolean(),
  primaryImageUrl: z.string().nullable(),
  variantsCount: z.number(),
  minPrice: z.number().nullable(),
  maxPrice: z.number().nullable(),
  totalStock: z.number(),
  belowMinimum: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export type ProductListItem = z.infer<typeof productListItemSchema>

export const productDetailSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  brand: z.string().nullable(),
  unit: z.string(),
  categoryId: z.string().nullable(),
  categoryName: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  variants: variantSchema.array(),
  images: productImageSchema.array(),
  suppliers: productSupplierLinkSchema.array(),
})

export type ProductDetail = z.infer<typeof productDetailSchema>

export const productListResultSchema = z.object({
  items: productListItemSchema.array(),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
})

export type ProductListResult = z.infer<typeof productListResultSchema>

export const createProductInputSchema = z.object({
  categoryId: z.string().nullable().optional(),
  code: z
    .string()
    .trim()
    .min(1, "Informe o código do produto.")
    .max(40, "O código deve ter no máximo 40 caracteres."),
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome do produto.")
    .max(160, "O nome deve ter no máximo 160 caracteres."),
  description: z.string().nullable().optional(),
  brand: z.string().nullable().optional(),
  unit: z.string().default("UN"),
  isActive: z.boolean().optional(),
  variants: variantInputSchema.array().min(1, "Informe ao menos uma variação."),
})

export type CreateProductInput = z.infer<typeof createProductInputSchema>

export const updateProductInputSchema = createProductInputSchema.extend({
  id: z.string(),
})

export type UpdateProductInput = z.infer<typeof updateProductInputSchema>

export const productListResultResultSchema = resultSchema(productListResultSchema)

export type ProductListResultResult = z.infer<
  typeof productListResultResultSchema
>

export const productDetailResultSchema = resultSchema(productDetailSchema)

export type ProductDetailResult = z.infer<typeof productDetailResultSchema>
