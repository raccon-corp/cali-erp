import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const confirmSaleItemSchema = z.object({
  itemType: z.enum(["variant", "kit"]),
  variantId: z.string().nullable(),
  kitId: z.string().nullable(),
  quantity: z.number().positive(),
  unitPrice: z.number().nonnegative(),
  discountAmount: z.number().nonnegative(),
  total: z.number().nonnegative(),
  promotionId: z.string().nullable(),
  originalUnitPrice: z.number().nullable(),
  sortOrder: z.number().int(),
  components: z.array(
    z.object({ variantId: z.string(), quantity: z.number().positive() }),
  ),
})

export type ConfirmSaleItem = z.infer<typeof confirmSaleItemSchema>

export const confirmSalePaymentSchema = z.object({
  paymentMethodId: z.string().nullable(),
  kind: z.enum(["cash", "pix", "debit", "credit", "transfer", "other"]),
  amount: z.number().positive(),
  installments: z.number().int().min(1),
  feePercent: z.number().nonnegative(),
  feeAmount: z.number().nonnegative(),
  netAmount: z.number().nonnegative(),
  description: z.string().nullable(),
})

export type ConfirmSalePayment = z.infer<typeof confirmSalePaymentSchema>

export const confirmSaleInputSchema = z.object({
  cashSessionId: z.string().nullable(),
  locationId: z.string(),
  customerId: z.string().nullable(),
  saleDate: z.string(),
  subtotal: z.number().nonnegative(),
  discountAmount: z.number().nonnegative(),
  discountAuthorizedBy: z.string().nullable(),
  total: z.number().nonnegative(),
  notes: z.string().nullable(),
  items: z.array(confirmSaleItemSchema).min(1, "Adicione ao menos um item."),
  payments: z.array(confirmSalePaymentSchema).min(1, "Informe o pagamento."),
  accountId: z.string().nullable(),
})

export type ConfirmSaleInput = z.infer<typeof confirmSaleInputSchema>

export const confirmSaleResultSchema = resultSchema(
  z.object({ saleId: z.string(), code: z.string() }),
)

export type ConfirmSaleResult = z.infer<typeof confirmSaleResultSchema>

export const cancelSaleInputSchema = z.object({
  saleId: z.string(),
  reason: z.string().trim().min(1, "Informe o motivo do cancelamento."),
})

export type CancelSaleInput = z.infer<typeof cancelSaleInputSchema>

export const saleReturnItemInputSchema = z.object({
  saleItemId: z.string().nullable(),
  variantId: z.string(),
  quantity: z.number().positive(),
  unitPrice: z.number().nonnegative(),
  refundAmount: z.number().nonnegative(),
  restock: z.boolean(),
})

export type SaleReturnItemInput = z.infer<typeof saleReturnItemInputSchema>

export const saleReturnPaymentInputSchema = z.object({
  accountId: z.string().nullable(),
  paymentMethodId: z.string().nullable(),
  amount: z.number().positive(),
})

export type SaleReturnPaymentInput = z.infer<typeof saleReturnPaymentInputSchema>

export const registerSaleReturnInputSchema = z.object({
  saleId: z.string(),
  reason: z.string().trim().min(1, "Informe o motivo da devolução.").optional(),
  notes: z.string().nullable(),
  items: z.array(saleReturnItemInputSchema).min(1, "Selecione ao menos um item."),
  payments: z.array(saleReturnPaymentInputSchema),
})

export type RegisterSaleReturnInput = z.infer<
  typeof registerSaleReturnInputSchema
>

export const registerSaleReturnResultSchema = resultSchema(
  z.object({ returnId: z.string() }),
)

export type RegisterSaleReturnResult = z.infer<
  typeof registerSaleReturnResultSchema
>
