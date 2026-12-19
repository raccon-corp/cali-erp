import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const cashSessionStatusSchema = z.enum(["open", "closed"])

export const cashMovementTypeSchema = z.enum([
  "opening",
  "sale",
  "sale_return",
  "cash_in",
  "cash_out",
  "closing",
  "adjustment",
])

export const cashMovementSchema = z.object({
  id: z.string(),
  cashSessionId: z.string(),
  type: cashMovementTypeSchema,
  amount: z.number(),
  description: z.string().nullable(),
  saleId: z.string().nullable(),
  paymentMethodId: z.string().nullable(),
  paymentMethodName: z.string().nullable(),
  paymentMethodKind: z.string().nullable(),
  createdAt: z.string(),
})

export type CashMovement = z.infer<typeof cashMovementSchema>

export const cashSessionSchema = z.object({
  id: z.string(),
  code: z.string(),
  locationId: z.string().nullable(),
  locationName: z.string().nullable(),
  accountId: z.string().nullable(),
  openedAt: z.string(),
  openingAmount: z.number(),
  expectedAmount: z.number(),
  closingAmount: z.number(),
  difference: z.number(),
  status: cashSessionStatusSchema,
  closedAt: z.string().nullable(),
  notes: z.string().nullable(),
})

export type CashSession = z.infer<typeof cashSessionSchema>

export const cashSessionDetailSchema = cashSessionSchema.extend({
  movements: z.array(cashMovementSchema),
})

export type CashSessionDetail = z.infer<typeof cashSessionDetailSchema>

export const openCashSessionInputSchema = z.object({
  locationId: z.string().nullable(),
  accountId: z.string().nullable(),
  openingAmount: z.number().nonnegative(),
})

export type OpenCashSessionInput = z.infer<typeof openCashSessionInputSchema>

export const cashMovementInputSchema = z.object({
  sessionId: z.string(),
  type: z.enum(["cash_in", "cash_out"]),
  amount: z.number().positive("Informe um valor maior que zero."),
  description: z.string().trim().nullable().optional(),
})

export type CashMovementInput = z.infer<typeof cashMovementInputSchema>

export const cashSessionDetailResultSchema = resultSchema(cashSessionDetailSchema)

export type CashSessionDetailResult = z.infer<
  typeof cashSessionDetailResultSchema
>

export const cashSessionListResultSchema = resultSchema(cashSessionSchema.array())

export type CashSessionListResult = z.infer<typeof cashSessionListResultSchema>

export const cashSessionResultSchema = resultSchema(cashSessionSchema)

export type CashSessionResult = z.infer<typeof cashSessionResultSchema>
