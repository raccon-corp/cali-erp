import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const purchaseReceiptItemInputSchema = z.object({
  orderItemId: z.string(),
  variantId: z.string(),
  quantity: z.number().positive("Informe uma quantidade maior que zero."),
  unitCost: z.number().min(0),
})

export type PurchaseReceiptItemInput = z.infer<
  typeof purchaseReceiptItemInputSchema
>

export const payableInstallmentInputSchema = z.object({
  number: z.number().int().min(1),
  dueDate: z.string().min(1, "Informe a data de vencimento."),
  amount: z.number().min(0),
})

export type PayableInstallmentInput = z.infer<
  typeof payableInstallmentInputSchema
>

export const purchaseReceiptInputSchema = z.object({
  orderId: z.string(),
  locationId: z.string().min(1, "Informe o local de estoque."),
  receivedAt: z.string().nullable().optional(),
  invoiceNumber: z.string().trim().max(40).nullable().optional(),
  invoiceDate: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  items: z
    .array(purchaseReceiptItemInputSchema)
    .min(1, "Informe ao menos um item para receber."),
  generatePayable: z.boolean().optional(),
  payable: z
    .object({
      description: z.string().nullable().optional(),
      competenceDate: z.string().nullable().optional(),
      totalAmount: z.number().min(0),
      installments: z
        .array(payableInstallmentInputSchema)
        .min(1, "Informe ao menos uma parcela."),
    })
    .nullable()
    .optional(),
})

export type PurchaseReceiptInput = z.infer<typeof purchaseReceiptInputSchema>

export const purchaseReceiptListItemSchema = z.object({
  id: z.string(),
  code: z.string(),
  purchaseOrderId: z.string(),
  orderCode: z.string(),
  supplierName: z.string(),
  receivedAt: z.string(),
  invoiceNumber: z.string().nullable(),
  total: z.number(),
  itemsCount: z.number(),
})

export type PurchaseReceiptListItem = z.infer<
  typeof purchaseReceiptListItemSchema
>

export const purchaseReceiptListResultSchema = resultSchema(
  z.object({
    items: z.array(purchaseReceiptListItemSchema),
    total: z.number(),
  }),
)

export type PurchaseReceiptListResult = z.infer<
  typeof purchaseReceiptListResultSchema
>

export const purchaseReceiptCreatedResultSchema = resultSchema(
  z.object({ receiptId: z.string(), code: z.string() }),
)

export type PurchaseReceiptCreatedResult = z.infer<
  typeof purchaseReceiptCreatedResultSchema
>
