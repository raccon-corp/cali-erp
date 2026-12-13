import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const stockTransferItemInputSchema = z.object({
  variantId: z.string().min(1, "Informe o produto."),
  quantity: z
    .number()
    .finite("Informe uma quantidade válida.")
    .positive("A quantidade deve ser maior que zero."),
})

export type StockTransferItemInput = z.infer<
  typeof stockTransferItemInputSchema
>

export const createStockTransferInputSchema = z
  .object({
    fromLocationId: z.string().min(1, "Informe o local de origem."),
    toLocationId: z.string().min(1, "Informe o local de destino."),
    notes: z.string().trim().nullable().optional(),
    items: stockTransferItemInputSchema
      .array()
      .min(1, "Informe ao menos um item."),
  })
  .superRefine((data, ctx) => {
    if (data.fromLocationId === data.toLocationId) {
      ctx.addIssue({
        code: "custom",
        path: ["toLocationId"],
        message: "Origem e destino devem ser diferentes.",
      })
    }

    const ids = data.items.map((item) => item.variantId)

    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({
        code: "custom",
        path: ["items"],
        message: "Existem itens duplicados na transferência.",
      })
    }
  })

export type CreateStockTransferInput = z.infer<
  typeof createStockTransferInputSchema
>

export const stockTransferItemSchema = z.object({
  id: z.string(),
  variantId: z.string(),
  productName: z.string(),
  productCode: z.string(),
  sku: z.string(),
  attributes: z.string(),
  quantity: z.number(),
  unitCost: z.number(),
  totalCost: z.number(),
})

export type StockTransferItem = z.infer<typeof stockTransferItemSchema>

export const stockTransferSchema = z.object({
  id: z.string(),
  code: z.string(),
  fromLocationId: z.string(),
  fromLocationName: z.string(),
  toLocationId: z.string(),
  toLocationName: z.string(),
  status: z.string(),
  notes: z.string().nullable(),
  itemsCount: z.number(),
  totalQuantity: z.number(),
  totalCost: z.number(),
  createdAt: z.string(),
  completedAt: z.string().nullable(),
})

export type StockTransfer = z.infer<typeof stockTransferSchema>

export const stockTransferDetailSchema = stockTransferSchema.extend({
  items: stockTransferItemSchema.array(),
})

export type StockTransferDetail = z.infer<typeof stockTransferDetailSchema>

export const stockTransferListResultSchema = z.object({
  items: stockTransferSchema.array(),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
})

export type StockTransferListResult = z.infer<
  typeof stockTransferListResultSchema
>

export const createStockTransferResultSchema = resultSchema(
  z.object({ transferId: z.string() }),
)

export type CreateStockTransferResult = z.infer<
  typeof createStockTransferResultSchema
>
