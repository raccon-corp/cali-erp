import { z } from "zod"

import { resultSchema } from "@/lib/result"
import { pricingModeSchema } from "@/modules/pricing/schemas/variant-pricing"

export const priceAdjustmentListItemSchema = z.object({
  id: z.string(),
  description: z.string(),
  scope: z.string(),
  categoryName: z.string().nullable(),
  calculationMode: z.string(),
  discountType: z.string(),
  value: z.number(),
  reason: z.string().nullable(),
  appliedByName: z.string().nullable(),
  itemsCount: z.number(),
  createdAt: z.string(),
})

export type PriceAdjustmentListItem = z.infer<
  typeof priceAdjustmentListItemSchema
>

export const priceAdjustmentListResultSchema = resultSchema(
  priceAdjustmentListItemSchema.array(),
)

export type PriceAdjustmentListResult = z.infer<
  typeof priceAdjustmentListResultSchema
>

export const priceAdjustmentItemSchema = z.object({
  id: z.string(),
  variantId: z.string(),
  productName: z.string(),
  sku: z.string(),
  attributes: z.string(),
  oldSalePrice: z.number(),
  newSalePrice: z.number(),
  oldMinPrice: z.number(),
  newMinPrice: z.number(),
})

export type PriceAdjustmentItem = z.infer<typeof priceAdjustmentItemSchema>

export const priceAdjustmentItemsResultSchema = resultSchema(
  priceAdjustmentItemSchema.array(),
)

export type PriceAdjustmentItemsResult = z.infer<
  typeof priceAdjustmentItemsResultSchema
>

export const priceHistoryEntrySchema = z.object({
  id: z.string(),
  variantId: z.string(),
  productName: z.string(),
  sku: z.string(),
  attributes: z.string(),
  purchaseCost: z.number(),
  additionalCost: z.number(),
  taxRate: z.number(),
  marginPercent: z.number(),
  markupPercent: z.number(),
  suggestedPrice: z.number(),
  salePrice: z.number(),
  minPrice: z.number(),
  pricingMode: pricingModeSchema,
  source: z.string(),
  changedByName: z.string().nullable(),
  effectiveAt: z.string(),
})

export type PriceHistoryEntry = z.infer<typeof priceHistoryEntrySchema>

export const priceHistoryListResultSchema = resultSchema(
  priceHistoryEntrySchema.array(),
)

export type PriceHistoryListResult = z.infer<typeof priceHistoryListResultSchema>
