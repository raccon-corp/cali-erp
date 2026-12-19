import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const purchaseStatusSchema = z.enum([
  "draft",
  "ordered",
  "partially_received",
  "received",
  "cancelled",
])

export type PurchaseStatus = z.infer<typeof purchaseStatusSchema>

export const purchaseOrderItemSchema = z.object({
  id: z.string(),
  variantId: z.string(),
  productId: z.string(),
  productName: z.string(),
  productCode: z.string(),
  sku: z.string(),
  attributes: z.string(),
  quantity: z.number(),
  unitCost: z.number(),
  discountAmount: z.number(),
  total: z.number(),
  receivedQuantity: z.number(),
})

export type PurchaseOrderItem = z.infer<typeof purchaseOrderItemSchema>

export const purchaseReceiptSummarySchema = z.object({
  id: z.string(),
  code: z.string(),
  receivedAt: z.string(),
  invoiceNumber: z.string().nullable(),
  total: z.number(),
  itemsCount: z.number(),
})

export type PurchaseReceiptSummary = z.infer<typeof purchaseReceiptSummarySchema>

export const purchaseOrderDetailSchema = z.object({
  id: z.string(),
  code: z.string(),
  status: purchaseStatusSchema,
  supplierId: z.string(),
  supplierName: z.string(),
  orderDate: z.string(),
  expectedDate: z.string().nullable(),
  paymentTerms: z.string().nullable(),
  subtotal: z.number(),
  discountAmount: z.number(),
  freightAmount: z.number(),
  otherCosts: z.number(),
  total: z.number(),
  notes: z.string().nullable(),
  createdAt: z.string(),
  items: z.array(purchaseOrderItemSchema),
  receipts: z.array(purchaseReceiptSummarySchema),
})

export type PurchaseOrderDetail = z.infer<typeof purchaseOrderDetailSchema>

export const purchaseOrderListItemSchema = z.object({
  id: z.string(),
  code: z.string(),
  status: purchaseStatusSchema,
  supplierId: z.string(),
  supplierName: z.string(),
  orderDate: z.string(),
  expectedDate: z.string().nullable(),
  total: z.number(),
  itemsCount: z.number(),
  orderedQuantity: z.number(),
  receivedQuantity: z.number(),
})

export type PurchaseOrderListItem = z.infer<typeof purchaseOrderListItemSchema>

export const purchaseOrderFiltersSchema = z.object({
  status: z.enum([
    "all",
    "draft",
    "ordered",
    "partially_received",
    "received",
    "cancelled",
  ]),
  supplierId: z.string().nullable(),
  fromDate: z.string().nullable(),
  toDate: z.string().nullable(),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
})

export type PurchaseOrderFilters = z.infer<typeof purchaseOrderFiltersSchema>

export const purchaseOrderItemInputSchema = z.object({
  variantId: z.string(),
  quantity: z.number().positive("Informe uma quantidade maior que zero."),
  unitCost: z.number().min(0),
  discountAmount: z.number().min(0).optional(),
})

export type PurchaseOrderItemInput = z.infer<typeof purchaseOrderItemInputSchema>

export const purchaseOrderInputSchema = z.object({
  supplierId: z.string().min(1, "Informe o fornecedor."),
  orderDate: z.string().min(1, "Informe a data de emissão."),
  expectedDate: z.string().nullable().optional(),
  paymentTerms: z.string().trim().max(120).nullable().optional(),
  discountAmount: z.number().min(0).optional(),
  freightAmount: z.number().min(0).optional(),
  otherCosts: z.number().min(0).optional(),
  notes: z.string().nullable().optional(),
  status: z.enum(["draft", "ordered"]),
  items: z
    .array(purchaseOrderItemInputSchema)
    .min(1, "Adicione ao menos um item."),
})

export type PurchaseOrderInput = z.infer<typeof purchaseOrderInputSchema>

export const updatePurchaseOrderInputSchema = purchaseOrderInputSchema.extend({
  id: z.string(),
})

export type UpdatePurchaseOrderInput = z.infer<typeof updatePurchaseOrderInputSchema>

export const purchaseOrderListResultSchema = resultSchema(
  z.object({
    items: z.array(purchaseOrderListItemSchema),
    total: z.number(),
  }),
)

export type PurchaseOrderListResult = z.infer<
  typeof purchaseOrderListResultSchema
>

export const purchaseOrderResultSchema = resultSchema(purchaseOrderDetailSchema)

export type PurchaseOrderResult = z.infer<typeof purchaseOrderResultSchema>

export const purchaseOrderCreatedResultSchema = resultSchema(
  z.object({ id: z.string(), code: z.string() }),
)

export type PurchaseOrderCreatedResult = z.infer<
  typeof purchaseOrderCreatedResultSchema
>
