import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const pricingSettingsSchema = z.object({
  minMarginPercent: z.number(),
  updatedAt: z.string(),
})

export type PricingSettings = z.infer<typeof pricingSettingsSchema>

export const pricingSettingsInputSchema = z.object({
  minMarginPercent: z
    .number()
    .finite("Informe uma margem válida.")
    .nonnegative("A margem não pode ser negativa.")
    .max(100, "A margem deve ser menor que 100."),
})

export type PricingSettingsInput = z.infer<typeof pricingSettingsInputSchema>

export const pricingSettingsResultSchema = resultSchema(pricingSettingsSchema)

export type PricingSettingsResult = z.infer<typeof pricingSettingsResultSchema>
