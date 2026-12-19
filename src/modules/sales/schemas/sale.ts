import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const saleStatusSchema = z.enum([
  "draft",
  "confirmed",
  "cancelled",
  "returned",
  "partially_returned",
])

export type SaleStatus = z.infer<typeof saleStatusSchema>

export const saleListItemSchema = z.object({
  id: z.string(),
  code: z.string(),
  status: saleStatusSchema,
  saleDate: z.string(),
  total: z.number(),
  costTotal: z.number(),
  grossProfit: z.number(),
  customerName: z.string().nullable(),
  paymentSummary: z.string(),
  itemsCount: z.number(),
})

export type SaleListItem = z.infer<typeof saleListItemSchema>

export const saleFiltersSchema = z.object({
  search: z.string().default(""),
  status: z.enum(["all", "confirmed", "cancelled", "returned", "partially_returned"]).default("all"),
  startDate: z.string().nullable().default(null),
  endDate: z.string().nullable().default(null),
  customerId: z.string().nullable().default(null),
  paymentMethodId: z.string().nullable().default(null),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).default(20),
})

export type SaleFilters = z.infer<typeof saleFiltersSchema>

export const saleComponentSchema = z.object({
  id: z.string(),
  variantId: z.string(),
  quantity: z.number(),
  unitCost: z.number(),
  totalCost: z.number(),
  productName: z.string(),
  sku: z.string(),
})

export type SaleComponent = z.infer<typeof saleComponentSchema>

export const saleItemSchema = z.object({
  id: z.string(),
  itemType: z.enum(["variant", "kit"]),
  variantId: z.string().nullable(),
  kitId: z.string().nullable(),
  quantity: z.number(),
  unitPrice: z.number(),
  discountAmount: z.number(),
  total: z.number(),
  costTotal: z.number(),
  promotionId: z.string().nullable(),
  originalUnitPrice: z.number().nullable(),
  sortOrder: z.number(),
  description: z.string(),
  components: z.array(saleComponentSchema),
})

export type SaleItem = z.infer<typeof saleItemSchema>

export const salePaymentSchema = z.object({
  id: z.string(),
  paymentMethodId: z.string().nullable(),
  amount: z.number(),
  installments: z.number(),
  feePercent: z.number(),
  feeAmount: z.number(),
  netAmount: z.number(),
  description: z.string().nullable(),
  methodName: z.string(),
})

export type SalePayment = z.infer<typeof salePaymentSchema>

export const saleDetailSchema = z.object({
  id: z.string(),
  code: z.string(),
  status: saleStatusSchema,
  cashSessionId: z.string().nullable(),
  locationId: z.string().nullable(),
  locationName: z.string().nullable(),
  customerId: z.string().nullable(),
  customerName: z.string().nullable(),
  saleDate: z.string(),
  subtotal: z.number(),
  discountAmount: z.number(),
  total: z.number(),
  costTotal: z.number(),
  grossProfit: z.number(),
  notes: z.string().nullable(),
  cancelReason: z.string().nullable(),
  items: z.array(saleItemSchema),
  payments: z.array(salePaymentSchema),
})

export type SaleDetail = z.infer<typeof saleDetailSchema>

export const saleListResultSchema = resultSchema(
  z.object({ items: z.array(saleListItemSchema), total: z.number() }),
)

export type SaleListResult = z.infer<typeof saleListResultSchema>

export const saleDetailResultSchema = resultSchema(saleDetailSchema)

export type SaleDetailResult = z.infer<typeof saleDetailResultSchema>
