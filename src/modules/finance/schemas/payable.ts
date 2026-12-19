import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const payableListItemSchema = z.object({
  id: z.string(),
  code: z.string(),
  supplierId: z.string().nullable(),
  supplierName: z.string().nullable(),
  categoryId: z.string().nullable(),
  categoryName: z.string().nullable(),
  origin: z.enum(["purchase", "manual"]),
  description: z.string().nullable(),
  documentDate: z.string().nullable(),
  competenceDate: z.string().nullable(),
  totalAmount: z.number(),
  paidAmount: z.number(),
  status: z.enum(["open", "partial", "paid", "overdue", "cancelled"]),
  createdAt: z.string(),
})

export type PayableListItem = z.infer<typeof payableListItemSchema>

export const payableListResultSchema = z.object({
  items: payableListItemSchema.array(),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
})

export type PayableListResult = z.infer<typeof payableListResultSchema>

export const payableInstallmentSchema = z.object({
  id: z.string(),
  number: z.number(),
  dueDate: z.string(),
  amount: z.number(),
  paidAmount: z.number(),
  status: z.enum(["open", "partial", "paid", "overdue", "cancelled"]),
  paidAt: z.string().nullable(),
})

export type PayableInstallment = z.infer<typeof payableInstallmentSchema>

export const payablePaymentSchema = z.object({
  id: z.string(),
  installmentId: z.string().nullable(),
  accountId: z.string().nullable(),
  accountName: z.string().nullable(),
  amount: z.number(),
  interestAmount: z.number(),
  fineAmount: z.number(),
  discountAmount: z.number(),
  paidAt: z.string(),
  notes: z.string().nullable(),
})

export type PayablePayment = z.infer<typeof payablePaymentSchema>

export const payableDetailSchema = z.object({
  id: z.string(),
  code: z.string(),
  supplierId: z.string().nullable(),
  supplierName: z.string().nullable(),
  categoryId: z.string().nullable(),
  categoryName: z.string().nullable(),
  origin: z.enum(["purchase", "manual"]),
  description: z.string().nullable(),
  documentDate: z.string().nullable(),
  competenceDate: z.string().nullable(),
  totalAmount: z.number(),
  paidAmount: z.number(),
  status: z.enum(["open", "partial", "paid", "overdue", "cancelled"]),
  notes: z.string().nullable(),
  cancelledAt: z.string().nullable(),
  createdAt: z.string(),
  installments: payableInstallmentSchema.array(),
  payments: payablePaymentSchema.array(),
})

export type PayableDetail = z.infer<typeof payableDetailSchema>

export const payableInstallmentInputSchema = z.object({
  number: z.number().int().positive(),
  dueDate: z.string().min(1, "Informe o vencimento."),
  amount: z.number().positive("O valor da parcela deve ser maior que zero."),
})

export type PayableInstallmentInput = z.infer<
  typeof payableInstallmentInputSchema
>

export const createPayableInputSchema = z.object({
  supplierId: z.string().nullable().optional(),
  categoryId: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  documentDate: z.string().nullable().optional(),
  competenceDate: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  totalAmount: z.number().positive("Informe o valor total."),
  installments: payableInstallmentInputSchema
    .array()
    .min(1, "Informe ao menos uma parcela."),
})

export type CreatePayableInput = z.infer<typeof createPayableInputSchema>

export const updatePayableInputSchema = createPayableInputSchema.extend({
  id: z.string(),
})

export type UpdatePayableInput = z.infer<typeof updatePayableInputSchema>

export const settlePayableInputSchema = z.object({
  installmentId: z.string().min(1, "Informe a parcela."),
  accountId: z.string().nullable().optional(),
  amount: z.number().positive("Informe um valor maior que zero."),
  interestAmount: z.number().optional(),
  fineAmount: z.number().optional(),
  discountAmount: z.number().optional(),
  notes: z.string().nullable().optional(),
})

export type SettlePayableInput = z.infer<typeof settlePayableInputSchema>

export const payableFiltersSchema = z.object({
  search: z.string().default(""),
  status: z.enum(["all", "open", "overdue", "paid", "cancelled"]).default("all"),
  supplierId: z.string().nullable().default(null),
  categoryId: z.string().nullable().default(null),
  dueStart: z.string().nullable().default(null),
  dueEnd: z.string().nullable().default(null),
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().positive().default(20),
})

export type PayableFilters = z.infer<typeof payableFiltersSchema>

export const payableListResultResultSchema = resultSchema(payableListResultSchema)

export const payableDetailResultSchema = resultSchema(payableDetailSchema)
