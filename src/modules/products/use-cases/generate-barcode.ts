import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { generateEan13 } from "@/lib/ean13"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductsRepository } from "@/modules/products/repositories/products-repository"

const MAX_ATTEMPTS = 100

export class GenerateBarcodeUseCase {
  private readonly repository: ProductsRepository

  constructor(repository: ProductsRepository = new ProductsRepository()) {
    this.repository = repository
  }

  async execute(): Promise<Result<string>> {
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const candidate = generateEan13()
      const { data: exists, error } =
        await this.repository.barcodeExists(candidate)

      if (error) {
        return Err(getSupabaseErrorMessage(error))
      }

      if (!exists) {
        return Ok(candidate)
      }
    }

    return Err("Não foi possível gerar um código de barras único.")
  }
}
