import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const paymentSimulationInputSchema = z.object({
  salePrice: z.number().finite("Informe um preço válido.").nonnegative(),
  purchaseCost: z.number().finite().nonnegative(),
  additionalCost: z.number().finite().nonnegative(),
  taxRate: z.number().finite().nonnegative(),
  minMarginPercent: z.number().finite().nonnegative(),
  methodIds: z.array(z.string()).default([]),
  installments: z.number().int().min(1).default(1),
})

export type PaymentSimulationInput = z.infer<
  typeof paymentSimulationInputSchema
>

export const paymentSimulationResultSchema = z.object({
  methodId: z.string(),
  methodName: z.string(),
  feePercent: z.number(),
  maxInstallments: z.number(),
  feeAmount: z.number(),
  netAmount: z.number(),
  installmentAmount: z.number(),
  contributionAmount: z.number(),
  contributionPercent: z.number(),
  belowMinMargin: z.boolean(),
})

export type PaymentSimulationResult = z.infer<
  typeof paymentSimulationResultSchema
>

export const paymentSimulationListResultSchema = resultSchema(
  paymentSimulationResultSchema.array(),
)

export type PaymentSimulationListResult = z.infer<
  typeof paymentSimulationListResultSchema
>
