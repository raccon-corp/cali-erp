import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const receivableListItemSchema = z.object({
  id: z.string(),
  code: z.string(),
  customerId: z.string().nullable(),
  customerName: z.string().nullable(),
  categoryId: z.string().nullable(),
  categoryName: z.string().nullable(),
  origin: z.enum(["sale", "manual"]),
  description: z.string().nullable(),
  documentDate: z.string().nullable(),
  competenceDate: z.string().nullable(),
  totalAmount: z.number(),
  paidAmount: z.number(),
  status: z.enum(["open", "partial", "paid", "overdue", "cancelled"]),
  createdAt: z.string(),
})

export type ReceivableListItem = z.infer<typeof receivableListItemSchema>

export const receivableListResultSchema = z.object({
  items: receivableListItemSchema.array(),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
})

export type ReceivableListResult = z.infer<typeof receivableListResultSchema>

export const receivableInstallmentSchema = z.object({
  id: z.string(),
  number: z.number(),
  kind: z.enum(["cash", "pix", "debit", "credit", "transfer", "other"]),
  dueDate: z.string(),
  expectedSettlementDate: z.string().nullable(),
  amount: z.number(),
  paidAmount: z.number(),
  feePercent: z.number(),
  feeAmount: z.number(),
  netAmount: z.number(),
  status: z.enum(["open", "partial", "paid", "overdue", "cancelled"]),
  paidAt: z.string().nullable(),
  settledAt: z.string().nullable(),
  settlementAccountId: z.string().nullable(),
})

export type ReceivableInstallment = z.infer<typeof receivableInstallmentSchema>

export const receivablePaymentSchema = z.object({
  id: z.string(),
  installmentId: z.string().nullable(),
  accountId: z.string().nullable(),
  accountName: z.string().nullable(),
  amount: z.number(),
  interestAmount: z.number(),
  fineAmount: z.number(),
  discountAmount: z.number(),
  receivedAt: z.string(),
  notes: z.string().nullable(),
})

export type ReceivablePayment = z.infer<typeof receivablePaymentSchema>

export const receivableSettlementSchema = z.object({
  id: z.string(),
  installmentId: z.string(),
  accountId: z.string(),
  accountName: z.string(),
  amount: z.number(),
  settledAt: z.string(),
  notes: z.string().nullable(),
})

export type ReceivableSettlement = z.infer<typeof receivableSettlementSchema>

export const receivableDetailSchema = z.object({
  id: z.string(),
  code: z.string(),
  customerId: z.string().nullable(),
  customerName: z.string().nullable(),
  categoryId: z.string().nullable(),
  categoryName: z.string().nullable(),
  origin: z.enum(["sale", "manual"]),
  description: z.string().nullable(),
  documentDate: z.string().nullable(),
  competenceDate: z.string().nullable(),
  totalAmount: z.number(),
  paidAmount: z.number(),
  status: z.enum(["open", "partial", "paid", "overdue", "cancelled"]),
  notes: z.string().nullable(),
  cancelledAt: z.string().nullable(),
  createdAt: z.string(),
  installments: receivableInstallmentSchema.array(),
  payments: receivablePaymentSchema.array(),
  settlements: receivableSettlementSchema.array(),
})

export type ReceivableDetail = z.infer<typeof receivableDetailSchema>

export const receivableInstallmentInputSchema = z.object({
  number: z.number().int().positive(),
  kind: z.enum(["cash", "pix", "debit", "credit", "transfer", "other"]),
  dueDate: z.string().min(1, "Informe o vencimento."),
  expectedSettlementDate: z.string().nullable().optional(),
  amount: z.number().positive("O valor da parcela deve ser maior que zero."),
  feePercent: z.number().optional(),
  feeAmount: z.number().optional(),
  netAmount: z.number().optional(),
})

export type ReceivableInstallmentInput = z.infer<
  typeof receivableInstallmentInputSchema
>

export const createReceivableInputSchema = z.object({
  customerId: z.string().nullable().optional(),
  categoryId: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  documentDate: z.string().nullable().optional(),
  competenceDate: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  totalAmount: z.number().positive("Informe o valor total."),
  installments: receivableInstallmentInputSchema
    .array()
    .min(1, "Informe ao menos uma parcela."),
})

export type CreateReceivableInput = z.infer<typeof createReceivableInputSchema>

export const updateReceivableInputSchema = createReceivableInputSchema.extend({
  id: z.string(),
})

export type UpdateReceivableInput = z.infer<typeof updateReceivableInputSchema>

export const settleReceivableInputSchema = z.object({
  installmentId: z.string().min(1, "Informe a parcela."),
  accountId: z.string().nullable().optional(),
  amount: z.number().positive("Informe um valor maior que zero."),
  interestAmount: z.number().optional(),
  fineAmount: z.number().optional(),
  discountAmount: z.number().optional(),
  notes: z.string().nullable().optional(),
})

export type SettleReceivableInput = z.infer<typeof settleReceivableInputSchema>

export const settleCardReceivableInputSchema = z.object({
  installmentId: z.string().min(1, "Informe a parcela."),
  accountId: z.string().min(1, "Informe a conta de destino."),
  amount: z.number().positive("Informe um valor maior que zero."),
  notes: z.string().nullable().optional(),
})

export type SettleCardReceivableInput = z.infer<
  typeof settleCardReceivableInputSchema
>

export const cardReceivableListItemSchema = z.object({
  id: z.string(),
  receivableId: z.string(),
  code: z.string(),
  customerName: z.string().nullable(),
  number: z.number(),
  amount: z.number(),
  netAmount: z.number(),
  feePercent: z.number(),
  expectedSettlementDate: z.string().nullable(),
  status: z.enum(["open", "partial", "paid", "overdue", "cancelled"]),
  paidAmount: z.number(),
  settledAt: z.string().nullable(),
  settlementAccountId: z.string().nullable(),
})

export type CardReceivableListItem = z.infer<typeof cardReceivableListItemSchema>

export const cardReceivableListResultSchema = z.object({
  items: cardReceivableListItemSchema.array(),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
})

export type CardReceivableListResult = z.infer<
  typeof cardReceivableListResultSchema
>

export const receivableFiltersSchema = z.object({
  search: z.string().default(""),
  status: z.enum(["all", "open", "overdue", "paid", "cancelled"]).default("all"),
  customerId: z.string().nullable().default(null),
  categoryId: z.string().nullable().default(null),
  dueStart: z.string().nullable().default(null),
  dueEnd: z.string().nullable().default(null),
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().positive().default(20),
})

export type ReceivableFilters = z.infer<typeof receivableFiltersSchema>

export const cardReceivableFiltersSchema = z.object({
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().positive().default(20),
})

export type CardReceivableFilters = z.infer<typeof cardReceivableFiltersSchema>

export const receivableListResultResultSchema = resultSchema(
  receivableListResultSchema,
)

export const receivableDetailResultSchema = resultSchema(receivableDetailSchema)

export const cardReceivableListResultResultSchema = resultSchema(
  cardReceivableListResultSchema,
)
