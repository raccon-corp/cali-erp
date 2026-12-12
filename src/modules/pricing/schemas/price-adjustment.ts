import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const adjustmentScopeSchema = z.enum(["selected", "category", "all"])

export type AdjustmentScope = z.infer<typeof adjustmentScopeSchema>

export const adjustmentCalculationSchema = z.enum([
  "current_price",
  "recalculate",
])

export type AdjustmentCalculation = z.infer<typeof adjustmentCalculationSchema>

export const adjustmentValueTypeSchema = z.enum(["percentage", "value"])

export type AdjustmentValueType = z.infer<typeof adjustmentValueTypeSchema>

export const priceAdjustmentInputSchema = z
  .object({
    description: z
      .string()
      .trim()
      .min(1, "Informe a descrição do reajuste.")
      .max(200, "A descrição deve ter no máximo 200 caracteres."),
    reason: z.string().trim().max(1000).nullable().optional(),
    scope: adjustmentScopeSchema,
    categoryId: z.string().nullable().optional(),
    variantIds: z.array(z.string()).default([]),
    calculationMode: adjustmentCalculationSchema,
    valueType: adjustmentValueTypeSchema,
    value: z.number().finite("Informe um valor válido."),
  })
  .superRefine((data, ctx) => {
    if (data.scope === "selected" && data.variantIds.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["variantIds"],
        message: "Selecione ao menos uma variação.",
      })
    }

    if (data.scope === "category" && !data.categoryId) {
      ctx.addIssue({
        code: "custom",
        path: ["categoryId"],
        message: "Selecione a categoria.",
      })
    }

    if (data.calculationMode === "current_price" && data.value === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["value"],
        message: "Informe um percentual ou valor diferente de zero.",
      })
    }
  })

export type PriceAdjustmentInput = z.infer<typeof priceAdjustmentInputSchema>

export const priceAdjustmentPreviewItemSchema = z.object({
  variantId: z.string(),
  productName: z.string(),
  sku: z.string(),
  attributes: z.string(),
  oldSalePrice: z.number(),
  newSalePrice: z.number(),
  oldMinPrice: z.number(),
  newMinPrice: z.number(),
  suggestedPrice: z.number(),
  invalid: z.boolean(),
  message: z.string().nullable(),
})

export type PriceAdjustmentPreviewItem = z.infer<
  typeof priceAdjustmentPreviewItemSchema
>

export const priceAdjustmentPreviewSchema = z.object({
  items: priceAdjustmentPreviewItemSchema.array(),
  validCount: z.number(),
  invalidCount: z.number(),
})

export type PriceAdjustmentPreview = z.infer<
  typeof priceAdjustmentPreviewSchema
>

export const priceAdjustmentPreviewResultSchema = resultSchema(
  priceAdjustmentPreviewSchema,
)

export type PriceAdjustmentPreviewResult = z.infer<
  typeof priceAdjustmentPreviewResultSchema
>

export const priceAdjustmentApplyResultSchema = z.object({
  adjustmentId: z.string(),
  appliedCount: z.number(),
})

export type PriceAdjustmentApplyResult = z.infer<
  typeof priceAdjustmentApplyResultSchema
>

export const priceAdjustmentApplyResultResultSchema = resultSchema(
  priceAdjustmentApplyResultSchema,
)

export type PriceAdjustmentApplyResultResult = z.infer<
  typeof priceAdjustmentApplyResultResultSchema
>
