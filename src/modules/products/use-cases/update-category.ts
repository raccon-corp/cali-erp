import { z } from "zod"

import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductCategoriesRepository } from "@/modules/products/repositories/product-categories-repository"
import { categoryInputSchema, type Category } from "@/modules/products/schemas/category"

const updateCategoryInputSchema = categoryInputSchema.extend({ id: z.string() })

export type UpdateCategoryInput = z.infer<typeof updateCategoryInputSchema>

export class UpdateCategoryUseCase {
  private readonly repository: ProductCategoriesRepository

  constructor(
    repository: ProductCategoriesRepository = new ProductCategoriesRepository(),
  ) {
    this.repository = repository
  }

  async execute(input: UpdateCategoryInput): Promise<Result<Category>> {
    const parsed = updateCategoryInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados da categoria inválidos.")
    }

    const { id, parentId, name, description, isActive } = parsed.data

    const existing = await this.repository.nameExists(parentId, name, id)

    if (existing.error) {
      return Err(getSupabaseErrorMessage(existing.error))
    }

    if (existing.data) {
      return Err("Já existe uma categoria com este nome neste nível.")
    }

    const { data, error } = await this.repository.update(id, {
      parent_id: parentId,
      name,
      description: description ?? null,
      is_active: isActive ?? true,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Categoria não encontrada.")
    }

    return Ok(data)
  }
}
