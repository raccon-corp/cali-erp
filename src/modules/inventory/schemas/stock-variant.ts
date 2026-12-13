import { z } from "zod"

export const stockVariantSearchResultSchema = z.object({
  variantId: z.string(),
  productId: z.string(),
  productName: z.string(),
  productCode: z.string(),
  sku: z.string(),
  barcode: z.string().nullable(),
  attributes: z.string(),
  isActive: z.boolean(),
  purchaseCost: z.number(),
  averageCost: z.number(),
  quantity: z.number(),
  reservedQuantity: z.number(),
  minStock: z.number(),
})

export type StockVariantSearchResult = z.infer<
  typeof stockVariantSearchResultSchema
>
