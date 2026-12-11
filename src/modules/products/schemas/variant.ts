import { z } from "zod"

export const variantSchema = z.object({
  id: z.string(),
  productId: z.string(),
  sku: z.string(),
  barcode: z.string().nullable(),
  color: z.string().nullable(),
  size: z.string().nullable(),
  model: z.string().nullable(),
  purchaseCost: z.number(),
  additionalCost: z.number(),
  salePrice: z.number(),
  minPrice: z.number(),
  minStock: z.number(),
  maxStock: z.number(),
  weightKg: z.number().nullable(),
  isActive: z.boolean(),
  stockQuantity: z.number().default(0),
  reservedQuantity: z.number().default(0),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export type Variant = z.infer<typeof variantSchema>

export const variantInputSchema = z
  .object({
    id: z.string().optional(),
    sku: z
      .string()
      .trim()
      .min(1, "Informe o SKU.")
      .max(60, "O SKU deve ter no máximo 60 caracteres."),
    barcode: z.string().nullable().optional(),
    color: z.string().nullable().optional(),
    size: z.string().nullable().optional(),
    model: z.string().nullable().optional(),
    purchaseCost: z
      .number()
      .finite("Informe um valor numérico válido.")
      .nonnegative("O custo de compra não pode ser negativo."),
    additionalCost: z
      .number()
      .finite("Informe um valor numérico válido.")
      .nonnegative("O custo adicional não pode ser negativo."),
    salePrice: z
      .number()
      .finite("Informe um valor numérico válido.")
      .nonnegative("O preço de venda não pode ser negativo."),
    minPrice: z
      .number()
      .finite("Informe um valor numérico válido.")
      .nonnegative("O preço mínimo não pode ser negativo."),
    minStock: z
      .number()
      .int("O estoque mínimo deve ser um número inteiro.")
      .finite("Informe um valor numérico válido.")
      .nonnegative("O estoque mínimo não pode ser negativo."),
    maxStock: z
      .number()
      .int("O estoque máximo deve ser um número inteiro.")
      .finite("Informe um valor numérico válido.")
      .nonnegative("O estoque máximo não pode ser negativo."),
    weightKg: z.number().finite("Informe um valor numérico válido.").nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.maxStock > 0 && data.maxStock < data.minStock) {
      ctx.addIssue({
        code: "custom",
        path: ["maxStock"],
        message: "O estoque máximo deve ser maior ou igual ao estoque mínimo.",
      })
    }

    if (
      data.minPrice > 0 &&
      data.salePrice > 0 &&
      data.minPrice > data.salePrice
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["minPrice"],
        message: "O preço mínimo não pode ser maior que o preço de venda.",
      })
    }
  })

export type VariantInput = z.infer<typeof variantInputSchema>
