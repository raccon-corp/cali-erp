import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const inventoryCountTypeSchema = z.enum(["full", "partial"])

export type InventoryCountType = z.infer<typeof inventoryCountTypeSchema>

export const inventoryCountStatusSchema = z.enum([
  "draft",
  "counting",
  "review",
  "approved",
  "cancelled",
])

export type InventoryCountStatus = z.infer<typeof inventoryCountStatusSchema>

export const inventoryCountItemSchema = z.object({
  id: z.string(),
  variantId: z.string(),
  productName: z.string(),
  productCode: z.string(),
  sku: z.string(),
  attributes: z.string(),
  expectedQuantity: z.number(),
  countedQuantity: z.number().nullable(),
  divergence: z.number().nullable(),
})

export type InventoryCountItem = z.infer<typeof inventoryCountItemSchema>

export const inventoryCountEntrySchema = z.object({
  id: z.string(),
  variantId: z.string(),
  productName: z.string(),
  productCode: z.string(),
  sku: z.string(),
  attributes: z.string(),
  quantity: z.number(),
  countedAt: z.string(),
  notes: z.string().nullable(),
})

export type InventoryCountEntry = z.infer<typeof inventoryCountEntrySchema>

export const inventoryCountListItemSchema = z.object({
  id: z.string(),
  code: z.string(),
  status: inventoryCountStatusSchema,
  type: inventoryCountTypeSchema,
  locationId: z.string().nullable(),
  locationName: z.string().nullable(),
  createdAt: z.string(),
  itemsCount: z.number(),
  countedCount: z.number(),
})

export type InventoryCountListItem = z.infer<typeof inventoryCountListItemSchema>

export const inventoryCountDetailSchema = z.object({
  id: z.string(),
  code: z.string(),
  status: inventoryCountStatusSchema,
  type: inventoryCountTypeSchema,
  blindCount: z.boolean(),
  locationId: z.string().nullable(),
  locationName: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: z.string(),
  startedAt: z.string().nullable(),
  completedAt: z.string().nullable(),
  approvedAt: z.string().nullable(),
  items: z.array(inventoryCountItemSchema),
  entries: z.array(inventoryCountEntrySchema),
})

export type InventoryCountDetail = z.infer<typeof inventoryCountDetailSchema>

export const inventoryCountFiltersSchema = z.object({
  status: z.enum([
    "all",
    "draft",
    "counting",
    "review",
    "approved",
    "cancelled",
  ]),
  locationId: z.string().nullable(),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
})

export type InventoryCountFilters = z.infer<typeof inventoryCountFiltersSchema>

export const inventoryCountInputSchema = z.object({
  type: inventoryCountTypeSchema,
  locationId: z.string().min(1, "Informe o local de estoque."),
  blindCount: z.boolean().optional(),
  notes: z.string().nullable().optional(),
  variantIds: z.array(z.string()).optional(),
})

export type InventoryCountInput = z.infer<typeof inventoryCountInputSchema>

export const inventoryCountListResultSchema = resultSchema(
  z.object({
    items: z.array(inventoryCountListItemSchema),
    total: z.number(),
  }),
)

export type InventoryCountListResult = z.infer<
  typeof inventoryCountListResultSchema
>

export const inventoryCountResultSchema = resultSchema(inventoryCountDetailSchema)

export type InventoryCountResult = z.infer<typeof inventoryCountResultSchema>

export const inventoryCountCreatedResultSchema = resultSchema(
  z.object({ id: z.string(), code: z.string() }),
)

export type InventoryCountCreatedResult = z.infer<
  typeof inventoryCountCreatedResultSchema
>

export const recordInventoryCountInputSchema = z.object({
  countId: z.string(),
  notes: z.string().nullable().optional(),
  items: z
    .array(
      z.object({
        countItemId: z.string(),
        variantId: z.string(),
        quantity: z.number().min(0),
      }),
    )
    .min(1, "Informe ao menos um item."),
})

export type RecordInventoryCountInput = z.infer<
  typeof recordInventoryCountInputSchema
>
