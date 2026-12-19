import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const stockMovementTypeSchema = z.enum([
  "entry",
  "exit",
  "transfer_in",
  "transfer_out",
  "loss",
  "damage",
  "return",
  "adjustment",
  "inventory",
])

export type StockMovementType = z.infer<typeof stockMovementTypeSchema>

export const manualMovementTypeSchema = z.enum([
  "entry",
  "exit",
  "loss",
  "damage",
  "return",
  "adjustment",
])

export type ManualMovementType = z.infer<typeof manualMovementTypeSchema>

export const movementOriginSchema = z.enum([
  "purchase",
  "return",
  "adjustment",
  "inventory",
  "transfer",
  "manual",
  "sale",
  "sale_return",
])

export type MovementOrigin = z.infer<typeof movementOriginSchema>

export const movementDirectionSchema = z.union([
  z.literal(1),
  z.literal(-1),
])

export type MovementDirection = z.infer<typeof movementDirectionSchema>

export const registerStockMovementInputSchema = z
  .object({
    variantId: z.string().min(1, "Informe o produto."),
    locationId: z.string().min(1, "Informe o local."),
    type: manualMovementTypeSchema,
    direction: movementDirectionSchema,
    quantity: z
      .number()
      .finite("Informe uma quantidade válida.")
      .positive("A quantidade deve ser maior que zero."),
    unitCost: z
      .number()
      .finite("Informe um custo válido.")
      .nonnegative("O custo não pode ser negativo.")
      .optional(),
    reason: z.string().trim().nullable().optional(),
    movementDate: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const requiresReason: ManualMovementType[] = [
      "loss",
      "damage",
      "return",
      "adjustment",
    ]

    if (requiresReason.includes(data.type) && !data.reason?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["reason"],
        message: "Informe o motivo desta movimentação.",
      })
    }
  })

export type RegisterStockMovementInput = z.infer<
  typeof registerStockMovementInputSchema
>

export const reverseStockMovementInputSchema = z.object({
  movementId: z.string().min(1, "Informe o movimento."),
  reason: z.string().trim().min(1, "Informe o motivo do estorno."),
})

export type ReverseStockMovementInput = z.infer<
  typeof reverseStockMovementInputSchema
>

export const stockMovementSchema = z.object({
  id: z.string(),
  variantId: z.string(),
  productId: z.string(),
  productName: z.string(),
  productCode: z.string(),
  sku: z.string(),
  attributes: z.string(),
  locationId: z.string(),
  locationName: z.string(),
  type: stockMovementTypeSchema,
  direction: movementDirectionSchema,
  quantity: z.number(),
  unitCost: z.number(),
  totalCost: z.number(),
  balanceQuantity: z.number().nullable(),
  balanceAverageCost: z.number().nullable(),
  movementDate: z.string(),
  origin: movementOriginSchema,
  originId: z.string().nullable(),
  stockTransferId: z.string().nullable(),
  relatedMovementId: z.string().nullable(),
  reason: z.string().nullable(),
  reversed: z.boolean(),
  createdAt: z.string(),
})

export type StockMovement = z.infer<typeof stockMovementSchema>

export const stockMovementListResultSchema = z.object({
  items: stockMovementSchema.array(),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
})

export type StockMovementListResult = z.infer<
  typeof stockMovementListResultSchema
>

export const registerStockMovementResultSchema = resultSchema(
  z.object({ movementId: z.string() }),
)

export type RegisterStockMovementResult = z.infer<
  typeof registerStockMovementResultSchema
>
