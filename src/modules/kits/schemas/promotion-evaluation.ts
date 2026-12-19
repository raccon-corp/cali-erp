import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const evaluationCartLineSchema = z.object({
  lineKey: z.string(),
  itemType: z.enum(["variant", "kit"]),
  variantId: z.string().nullable(),
  kitId: z.string().nullable(),
  categoryId: z.string().nullable(),
  quantity: z.number().positive(),
  unitPrice: z.number().nonnegative(),
})

export type EvaluationCartLine = z.infer<typeof evaluationCartLineSchema>

export const evaluationInputSchema = z.object({
  lines: z.array(evaluationCartLineSchema),
  customerId: z.string().nullable(),
})

export type EvaluationInput = z.infer<typeof evaluationInputSchema>

export const promotionLineApplicationSchema = z.object({
  lineKey: z.string(),
  discountAmount: z.number(),
  originalUnitPrice: z.number(),
})

export type PromotionLineApplication = z.infer<
  typeof promotionLineApplicationSchema
>

export const promotionApplicationSchema = z.object({
  promotionId: z.string(),
  promotionCode: z.string(),
  promotionName: z.string(),
  discountType: z.enum(["percentage", "value"]),
  value: z.number(),
  discountAmount: z.number(),
  lines: z.array(promotionLineApplicationSchema),
})

export type PromotionApplication = z.infer<typeof promotionApplicationSchema>

export const promotionEvaluationResultSchema = resultSchema(
  promotionApplicationSchema.array(),
)

export type PromotionEvaluationResult = z.infer<
  typeof promotionEvaluationResultSchema
>
