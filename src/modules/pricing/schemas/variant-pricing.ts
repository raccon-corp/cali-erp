import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const pricingModeSchema = z.enum(["margin", "markup"])

export type PricingMode = z.infer<typeof pricingModeSchema>

export const variantPricingStatusSchema = z.enum([
  "sem_preco",
  "abaixo_minimo",
  "ok",
  "inativo",
])

export type VariantPricingStatus = z.infer<typeof variantPricingStatusSchema>

export const variantPricingSchema = z.object({
  variantId: z.string(),
  productId: z.string(),
  productName: z.string(),
  productCode: z.string(),
  categoryId: z.string().nullable(),
  categoryName: z.string().nullable(),
  sku: z.string(),
  attributes: z.string(),
  isActive: z.boolean(),
  purchaseCost: z.number(),
  additionalCost: z.number(),
  taxId: z.string().nullable(),
  taxName: z.string().nullable(),
  taxRate: z.number(),
  pricingMode: pricingModeSchema,
  desiredMarginPercent: z.number(),
  markupPercent: z.number(),
  suggestedPrice: z.number(),
  salePrice: z.number(),
  minPrice: z.number(),
  contributionAmount: z.number(),
  contributionPercent: z.number(),
  status: variantPricingStatusSchema,
  updatedAt: z.string(),
})

export type VariantPricing = z.infer<typeof variantPricingSchema>

export const variantPricingListResultSchema = z.object({
  items: variantPricingSchema.array(),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
})

export type VariantPricingListResult = z.infer<
  typeof variantPricingListResultSchema
>

export const variantPricingResultSchema = resultSchema(variantPricingSchema)

export type VariantPricingResult = z.infer<typeof variantPricingResultSchema>

export const variantPricingListResultResultSchema = resultSchema(
  variantPricingListResultSchema,
)

export type VariantPricingListResultResult = z.infer<
  typeof variantPricingListResultResultSchema
>

export const saveVariantPricingInputSchema = z
  .object({
    variantId: z.string(),
    taxId: z.string().nullable(),
    pricingMode: pricingModeSchema,
    marginPercent: z
      .number()
      .finite("Informe uma margem válida.")
      .nonnegative("A margem não pode ser negativa.")
      .optional(),
    markupPercent: z
      .number()
      .finite("Informe um markup válido.")
      .nonnegative("O markup não pode ser negativo.")
      .optional(),
    salePrice: z.number().finite("Informe um preço válido.").nonnegative(),
    minPrice: z
      .number()
      .finite("Informe um preço mínimo válido.")
      .nonnegative()
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.pricingMode === "margin" && data.marginPercent == null) {
      ctx.addIssue({
        code: "custom",
        path: ["marginPercent"],
        message: "Informe a margem desejada.",
      })
    }

    if (data.pricingMode === "markup" && data.markupPercent == null) {
      ctx.addIssue({
        code: "custom",
        path: ["markupPercent"],
        message: "Informe o markup desejado.",
      })
    }
  })

export type SaveVariantPricingInput = z.infer<
  typeof saveVariantPricingInputSchema
>
