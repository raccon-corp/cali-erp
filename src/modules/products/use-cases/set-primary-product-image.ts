import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductImagesRepository } from "@/modules/products/repositories/product-images-repository"

export class SetPrimaryProductImageUseCase {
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

    const { data: images, error: listError } = await this.repository.listByProduct(
      image.productId,
    )

    if (listError) {
      return Err(getSupabaseErrorMessage(listError))
    }

    for (const other of images) {
      if (other.id !== id && other.isPrimary) {
        const { error } = await this.repository.update(other.id, {
          is_primary: false,
        })

        if (error) {
          return Err(getSupabaseErrorMessage(error))
        }
      }
    }

    const { error } = await this.repository.update(id, { is_primary: true })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(undefined)
  }
}
