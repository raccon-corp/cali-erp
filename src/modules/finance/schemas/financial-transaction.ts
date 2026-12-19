import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const financialTransactionSchema = z.object({
  id: z.string(),
  accountId: z.string(),
  accountName: z.string(),
  direction: z.enum(["in", "out"]),
  amount: z.number(),
  settledAt: z.string(),
  competenceDate: z.string().nullable(),
  categoryId: z.string().nullable(),
  categoryName: z.string().nullable(),
  description: z.string().nullable(),
  origin: z.enum([
    "sale",
    "sale_return",
    "purchase",
    "payable",
    "receivable",
    "card_settlement",
    "transfer",
    "withdrawal",
    "manual",
    "adjustment",
    "opening",
    "closing",
  ]),
  originId: z.string().nullable(),
  relatedTransactionId: z.string().nullable(),
  transferGroupId: z.string().nullable(),
})

export type FinancialTransaction = z.infer<typeof financialTransactionSchema>

export const financialTransactionListResultSchema = z.object({
  items: financialTransactionSchema.array(),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
})

export type FinancialTransactionListResult = z.infer<
  typeof financialTransactionListResultSchema
>

export const financialTransactionFiltersSchema = z.object({
  accountId: z.string().nullable().default(null),
  categoryId: z.string().nullable().default(null),
  origin: z.string().nullable().default(null),
  startDate: z.string().nullable().default(null),
  endDate: z.string().nullable().default(null),
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().positive().default(20),
})

export type FinancialTransactionFilters = z.infer<
  typeof financialTransactionFiltersSchema
>

export const registerTransactionInputSchema = z.object({
  accountId: z.string().min(1, "Informe a conta."),
  direction: z.enum(["in", "out"]),
  amount: z.number().positive("Informe um valor maior que zero."),
  settledAt: z.string().min(1, "Informe a data."),
  competenceDate: z.string().nullable().optional(),
  categoryId: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
})

export type RegisterTransactionInput = z.infer<
  typeof registerTransactionInputSchema
>

export const transferInputSchema = z.object({
  fromAccountId: z.string().min(1, "Informe a conta de origem."),
  toAccountId: z.string().min(1, "Informe a conta de destino."),
  amount: z.number().positive("Informe um valor maior que zero."),
  settledAt: z.string().min(1, "Informe a data."),
  description: z.string().nullable().optional(),
})

export type TransferInput = z.infer<typeof transferInputSchema>

export const withdrawalInputSchema = z.object({
  accountId: z.string().min(1, "Informe a conta."),
  amount: z.number().positive("Informe um valor maior que zero."),
  settledAt: z.string().min(1, "Informe a data."),
  description: z.string().nullable().optional(),
})

export type WithdrawalInput = z.infer<typeof withdrawalInputSchema>

export const cashFlowSummarySchema = z.object({
  totalBalance: z.number(),
  totalInflow: z.number(),
  totalOutflow: z.number(),
  accountBalances: z.array(
    z.object({
      accountId: z.string(),
      accountName: z.string(),
      balance: z.number(),
    }),
  ),
})

export type CashFlowSummary = z.infer<typeof cashFlowSummarySchema>

export const cashFlowProjectionSchema = z.object({
  currentBalance: z.number(),
  openReceivables: z.number(),
  openPayables: z.number(),
  projectedBalance: z.number(),
  byPeriod: z.array(
    z.object({
      period: z.string(),
      expectedInflow: z.number(),
      expectedOutflow: z.number(),
      balance: z.number(),
    }),
  ),
})

export type CashFlowProjection = z.infer<typeof cashFlowProjectionSchema>

export const financialTransactionListResultResultSchema = resultSchema(
  financialTransactionListResultSchema,
)

export const cashFlowSummaryResultSchema = resultSchema(cashFlowSummarySchema)

export const cashFlowProjectionResultSchema = resultSchema(cashFlowProjectionSchema)
