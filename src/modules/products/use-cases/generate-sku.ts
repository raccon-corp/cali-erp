import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductsRepository } from "@/modules/products/repositories/products-repository"

export type GenerateSkuInput = {
  productCode: string
  color?: string | null
  size?: string | null
  model?: string | null
}

function normalizePart(value: string): string {
  return value
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export class GenerateSkuUseCase {
  private readonly repository: ProductsRepository

  constructor(repository: ProductsRepository = new ProductsRepository()) {
    this.repository = repository
  }

  async execute(input: GenerateSkuInput): Promise<Result<string>> {
    const parts = [input.productCode, input.color, input.size, input.model]
      .filter(
        (part): part is string =>
          typeof part === "string" && part.trim().length > 0,
      )
      .map((part) => normalizePart(part))
      .filter((part) => part.length > 0)

    const base = parts.join("-").slice(0, 55)

    if (!base) {
      return Err("Não foi possível gerar o SKU.")
    }

    let candidate = base
    let suffix = 2

    while (suffix <= 1000) {
      const { data: exists, error } = await this.repository.skuExists(candidate)

      if (error) {
        return Err(getSupabaseErrorMessage(error))
      }

      if (!exists) {
        return Ok(candidate)
      }

      candidate = `${base}-${suffix}`
      suffix += 1
    }

    return Err("Não foi possível gerar um SKU único.")
  }
}
