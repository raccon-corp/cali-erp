import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const promotionKindSchema = z.enum([
  "quantity_discount",
  "combo",
  "buy_x_get_y",
])

export type PromotionKind = z.infer<typeof promotionKindSchema>

export const discountTypeSchema = z.enum(["percentage", "value"])

export type DiscountType = z.infer<typeof discountTypeSchema>

export const promotionTargetTypeSchema = z.enum(["variant", "kit", "category"])

export type PromotionTargetType = z.infer<typeof promotionTargetTypeSchema>

export const promotionItemRoleSchema = z.enum(["required", "reward"])

export type PromotionItemRole = z.infer<typeof promotionItemRoleSchema>

export const promotionSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  kind: promotionKindSchema,
  discountType: discountTypeSchema,
  value: z.number(),
  minQuantity: z.number(),
  startsAt: z.string().nullable(),
  endsAt: z.string().nullable(),
  isActive: z.boolean(),
  priority: z.number(),
  maxUses: z.number().nullable(),
  maxUsesPerCustomer: z.number().nullable(),
  stackable: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export type Promotion = z.infer<typeof promotionSchema>

export const promotionTargetSchema = z.object({
  id: z.string(),
  promotionId: z.string(),
  targetType: promotionTargetTypeSchema,
  targetId: z.string(),
})

export type PromotionTarget = z.infer<typeof promotionTargetSchema>

export const promotionItemSchema = z.object({
  id: z.string(),
  promotionId: z.string(),
  role: promotionItemRoleSchema,
  variantId: z.string().nullable(),
  kitId: z.string().nullable(),
  quantity: z.number(),
})

export type PromotionItem = z.infer<typeof promotionItemSchema>

export const promotionTargetDetailSchema = promotionTargetSchema.extend({
  targetLabel: z.string(),
})

export type PromotionTargetDetail = z.infer<typeof promotionTargetDetailSchema>

export const promotionItemDetailSchema = promotionItemSchema.extend({
  label: z.string(),
})

export type PromotionItemDetail = z.infer<typeof promotionItemDetailSchema>

export const promotionDetailSchema = promotionSchema.extend({
  targets: z.array(promotionTargetDetailSchema),
  items: z.array(promotionItemDetailSchema),
})

export type PromotionDetail = z.infer<typeof promotionDetailSchema>

export const promotionListItemSchema = promotionSchema.extend({
  targetsCount: z.number(),
  usageCount: z.number(),
})

export type PromotionListItem = z.infer<typeof promotionListItemSchema>

export const promotionTargetInputSchema = z.object({
  targetType: promotionTargetTypeSchema,
  targetId: z.string(),
})

export type PromotionTargetInput = z.infer<typeof promotionTargetInputSchema>

export const promotionItemInputSchema = z.object({
  role: promotionItemRoleSchema,
  variantId: z.string().nullable(),
  kitId: z.string().nullable(),
  quantity: z.number().finite().positive().optional(),
})

export type PromotionItemInput = z.infer<typeof promotionItemInputSchema>

export const promotionInputSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome da promoção.").max(160, "Máximo de 160 caracteres."),
  description: z.string().trim().max(500, "Máximo de 500 caracteres.").nullable().optional(),
  kind: promotionKindSchema,
  discountType: discountTypeSchema,
  value: z.number().finite().nonnegative(),
  minQuantity: z.number().int().min(1).optional(),
  startsAt: z.string().nullable().optional(),
  endsAt: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  priority: z.number().int().optional(),
  maxUses: z.number().int().nonnegative().nullable().optional(),
  maxUsesPerCustomer: z.number().int().nonnegative().nullable().optional(),
  stackable: z.boolean().optional(),
  targets: z.array(promotionTargetInputSchema).min(1, "Selecione ao menos um alvo."),
  items: z.array(promotionItemInputSchema),
})

export type PromotionInput = z.infer<typeof promotionInputSchema>

export const updatePromotionInputSchema = promotionInputSchema.extend({
  id: z.string(),
})

export type UpdatePromotionInput = z.infer<typeof updatePromotionInputSchema>

export const promotionListResultSchema = resultSchema(
  z.object({ items: z.array(promotionListItemSchema), total: z.number() }),
)

export type PromotionListResult = z.infer<typeof promotionListResultSchema>

export const promotionDetailResultSchema = resultSchema(promotionDetailSchema)

export type PromotionDetailResult = z.infer<typeof promotionDetailResultSchema>

export const promotionResultSchema = resultSchema(promotionSchema)

export type PromotionResult = z.infer<typeof promotionResultSchema>
