import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const paymentMethodSchema = z.object({
  id: z.string(),
  name: z.string(),
  feePercent: z.number(),
  maxInstallments: z.number(),
  isActive: z.boolean(),
  sortOrder: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export type PaymentMethod = z.infer<typeof paymentMethodSchema>

export const paymentMethodInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome da forma de pagamento.")
    .max(80, "O nome deve ter no máximo 80 caracteres."),
  feePercent: z
    .number()
    .finite("Informe uma taxa válida.")
    .nonnegative("A taxa não pode ser negativa.")
    .max(100, "A taxa deve ser menor que 100."),
  maxInstallments: z
    .number()
    .int("O máximo de parcelas deve ser um número inteiro.")
    .min(1, "Informe ao menos 1 parcela.")
    .max(120, "O máximo de parcelas é 120."),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
})

export type PaymentMethodInput = z.infer<typeof paymentMethodInputSchema>

export const updatePaymentMethodInputSchema = paymentMethodInputSchema.extend({
  id: z.string(),
})

export type UpdatePaymentMethodInput = z.infer<
  typeof updatePaymentMethodInputSchema
>

export const paymentMethodResultSchema = resultSchema(paymentMethodSchema)

export type PaymentMethodResult = z.infer<typeof paymentMethodResultSchema>

export const listPaymentMethodsResultSchema = resultSchema(
  paymentMethodSchema.array(),
)

export type ListPaymentMethodsResult = z.infer<
  typeof listPaymentMethodsResultSchema
>
