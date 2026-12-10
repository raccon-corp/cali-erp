import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductImagesRepository } from "@/modules/products/repositories/product-images-repository"

export type ReorderProductImagesInput = {
  orderedIds: string[]
}

export class ReorderProductImagesUseCase {
  private readonly repository: ProductImagesRepository

  constructor(repository: ProductImagesRepository = new ProductImagesRepository()) {
    this.repository = repository
  }

  async execute(input: ReorderProductImagesInput): Promise<Result<void>> {
    const { orderedIds } = input

    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return Err("Nenhuma imagem para reordenar.")
    }

    const { error } = await this.repository.updateSortOrders(orderedIds)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(undefined)
  }
}
