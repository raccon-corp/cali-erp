import { z } from "zod"

export const productImageSchema = z.object({
  id: z.string(),
  productId: z.string(),
  variantId: z.string().nullable(),
  url: z.string().nullable(),
  storagePath: z.string(),
  isPrimary: z.boolean(),
  sortOrder: z.number(),
  createdAt: z.string(),
})

export type ProductImage = z.infer<typeof productImageSchema>
