import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductImagesRepository } from "@/modules/products/repositories/product-images-repository"
import type { ProductImage } from "@/modules/products/schemas/product-image"

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"]
const MAX_SIZE_BYTES = 5 * 1024 * 1024

export type UploadProductImageInput = {
  productId: string
  variantId?: string | null
  file: File
}

function extensionFor(mimeType: string): string {
  switch (mimeType) {
    case "image/png":
      return "png"
    case "image/webp":
      return "webp"
    default:
      return "jpg"
  }
}

export class UploadProductImageUseCase {
  private readonly repository: ProductImagesRepository

  constructor(repository: ProductImagesRepository = new ProductImagesRepository()) {
    this.repository = repository
  }

  async execute(input: UploadProductImageInput): Promise<Result<ProductImage>> {
    const { productId, variantId, file } = input

    if (!productId) {
      return Err("Informe o produto.")
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return Err("Formato de imagem não suportado. Use JPG, PNG ou WebP.")
    }

    if (file.size > MAX_SIZE_BYTES) {
      return Err("A imagem deve ter no máximo 5MB.")
    }

    const path = `products/${productId}/${crypto.randomUUID()}.${extensionFor(file.type)}`

    const existing = await this.repository.listByProduct(productId)

    if (existing.error) {
      return Err(getSupabaseErrorMessage(existing.error))
    }

    const sortOrder =
      existing.data.reduce((max, image) => Math.max(max, image.sortOrder), -1) + 1
    const isPrimary = existing.data.length === 0

    const upload = await this.repository.upload(file, path)

    if (upload.error) {
      return Err(getSupabaseErrorMessage(upload.error))
    }

    const publicUrl = this.repository.getPublicUrl(path)

    const { data, error } = await this.repository.create({
      product_id: productId,
      variant_id: variantId ?? null,
      storage_path: path,
      url: publicUrl,
      is_primary: isPrimary,
      sort_order: sortOrder,
    })

    if (error) {
      await this.repository.remove(path)
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      await this.repository.remove(path)
      return Err("Não foi possível salvar a imagem.")
    }

    return Ok(data)
  }
}
