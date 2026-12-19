import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const pricingModeSchema = z.enum(["margin", "markup"])

export type PricingMode = z.infer<typeof pricingModeSchema>

export const kitItemSchema = z.object({
  id: z.string(),
  kitId: z.string(),
  variantId: z.string(),
  quantity: z.number(),
  productName: z.string(),
  productCode: z.string(),
  sku: z.string(),
  attributes: z.string(),
  averageCost: z.number(),
  availableQuantity: z.number(),
})

export type KitItem = z.infer<typeof kitItemSchema>

export const kitSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  salePrice: z.number(),
  minPrice: z.number(),
  desiredMarginPercent: z.number(),
  markupPercent: z.number(),
  pricingMode: pricingModeSchema,
  totalCost: z.number(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export type Kit = z.infer<typeof kitSchema>

export const kitListItemSchema = kitSchema.extend({
  itemsCount: z.number(),
  availableQuantity: z.number(),
})

export type KitListItem = z.infer<typeof kitListItemSchema>

export const kitDetailSchema = kitSchema.extend({
  items: z.array(kitItemSchema),
  availableQuantity: z.number(),
})

export type KitDetail = z.infer<typeof kitDetailSchema>

export const kitItemInputSchema = z.object({
  variantId: z.string(),
  quantity: z
    .number()
    .finite("Informe uma quantidade válida.")
    .positive("A quantidade deve ser maior que zero."),
})

export type KitItemInput = z.infer<typeof kitItemInputSchema>

export const kitInputSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do kit.").max(160, "Máximo de 160 caracteres."),
  description: z.string().trim().max(500, "Máximo de 500 caracteres.").nullable().optional(),
  items: z.array(kitItemInputSchema).min(1, "Adicione ao menos um componente."),
  pricingMode: pricingModeSchema,
  desiredMarginPercent: z.number().finite().nonnegative().max(1000).optional(),
  markupPercent: z.number().finite().nonnegative().max(1000).optional(),
  salePrice: z.number().finite().nonnegative(),
  minPrice: z.number().finite().nonnegative(),
  isActive: z.boolean().optional(),
})

export type KitInput = z.infer<typeof kitInputSchema>

export const updateKitInputSchema = kitInputSchema.extend({
  id: z.string(),
})

export type UpdateKitInput = z.infer<typeof updateKitInputSchema>

export const kitListResultSchema = resultSchema(
  z.object({ items: z.array(kitListItemSchema), total: z.number() }),
)

export type KitListResult = z.infer<typeof kitListResultSchema>

export const kitDetailResultSchema = resultSchema(kitDetailSchema)

export type KitDetailResult = z.infer<typeof kitDetailResultSchema>

export const kitResultSchema = resultSchema(kitSchema)

export type KitResult = z.infer<typeof kitResultSchema>
