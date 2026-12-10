import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductImagesRepository } from "@/modules/products/repositories/product-images-repository"

export class RemoveProductImageUseCase {
  private readonly repository: ProductImagesRepository

  constructor(repository: ProductImagesRepository = new ProductImagesRepository()) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<void>> {
    const { data: image, error: findError } = await this.repository.findById(id)

    if (findError) {
      return Err(getSupabaseErrorMessage(findError))
    }

    if (!image) {
      return Err("Imagem não encontrada.")
    }

    const { error: deleteError } = await this.repository.delete(id)

    if (deleteError) {
      return Err(getSupabaseErrorMessage(deleteError))
    }

    await this.repository.remove(image.storagePath)

    if (image.isPrimary) {
      const remaining = await this.repository.listByProduct(image.productId)

      if (!remaining.error && remaining.data.length > 0) {
        const next = [...remaining.data].sort(
          (a, b) => a.sortOrder - b.sortOrder,
        )[0]

        await this.repository.update(next.id, { is_primary: true })
      }
    }

    return Ok(undefined)
  }
}
