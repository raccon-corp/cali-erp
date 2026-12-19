import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const paymentMethodKindValues = [
  "cash",
  "pix",
  "debit",
  "credit",
  "transfer",
  "other",
] as const

export type PaymentMethodKind = (typeof paymentMethodKindValues)[number]

export const paymentMethodKindSchema = z.enum(paymentMethodKindValues)

export const paymentMethodFeeTierSchema = z.object({
  id: z.string(),
  minInstallments: z.number(),
  maxInstallments: z.number().nullable(),
  feePercent: z.number(),
})

export type PaymentMethodFeeTier = z.infer<typeof paymentMethodFeeTierSchema>

export const paymentMethodSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: paymentMethodKindSchema,
  feePercent: z.number(),
  maxInstallments: z.number(),
  isActive: z.boolean(),
  sortOrder: z.number(),
  feeTiers: paymentMethodFeeTierSchema.array(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export type PaymentMethod = z.infer<typeof paymentMethodSchema>

export const paymentMethodFeeTierInputSchema = z
  .object({
    minInstallments: z.number().int().min(1, "Informe a parcela inicial."),
    maxInstallments: z
      .number()
      .int()
      .min(1, "Informe uma parcela final válida.")
      .nullable(),
    feePercent: z
      .number()
      .finite("Informe uma taxa válida.")
      .nonnegative("A taxa não pode ser negativa.")
      .max(100, "A taxa deve ser menor que 100."),
  })
  .refine(
    (tier) =>
      tier.maxInstallments === null ||
      tier.maxInstallments >= tier.minInstallments,
    {
      message: "A parcela final deve ser maior ou igual à inicial.",
      path: ["maxInstallments"],
    },
  )

export type PaymentMethodFeeTierInput = z.infer<
  typeof paymentMethodFeeTierInputSchema
>

export const paymentMethodInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome da forma de pagamento.")
    .max(80, "O nome deve ter no máximo 80 caracteres."),
  kind: paymentMethodKindSchema.default("other"),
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
  feeTiers: paymentMethodFeeTierInputSchema.array().default([]),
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
