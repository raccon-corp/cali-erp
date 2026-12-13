import { z } from "zod"

export const stockPositionSchema = z.object({
  id: z.string(),
  variantId: z.string(),
  productId: z.string(),
  productName: z.string(),
  productCode: z.string(),
  categoryId: z.string().nullable(),
  categoryName: z.string().nullable(),
  sku: z.string(),
  barcode: z.string().nullable(),
  attributes: z.string(),
  locationId: z.string(),
  locationName: z.string(),
  locationKind: z.string(),
  productActive: z.boolean(),
  variantActive: z.boolean(),
  quantity: z.number(),
  reservedQuantity: z.number(),
  availableQuantity: z.number(),
  averageCost: z.number(),
  totalValue: z.number(),
  minStock: z.number(),
  belowMinimum: z.boolean(),
  updatedAt: z.string(),
})

export type StockPosition = z.infer<typeof stockPositionSchema>

export const stockPositionListResultSchema = z.object({
  items: stockPositionSchema.array(),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
})

export type StockPositionListResult = z.infer<
  typeof stockPositionListResultSchema
>
