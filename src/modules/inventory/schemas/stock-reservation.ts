import { z } from "zod"

export const stockReservationSchema = z.object({
  id: z.string(),
  variantId: z.string(),
  productName: z.string(),
  productCode: z.string(),
  sku: z.string(),
  attributes: z.string(),
  locationId: z.string(),
  locationName: z.string(),
  quantity: z.number(),
  status: z.string(),
  origin: z.string(),
  expiresAt: z.string().nullable(),
  createdAt: z.string(),
})

export type StockReservation = z.infer<typeof stockReservationSchema>

export const stockReservationListResultSchema = z.object({
  items: stockReservationSchema.array(),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
})

export type StockReservationListResult = z.infer<
  typeof stockReservationListResultSchema
>
