import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ProductSuppliersRepository } from "@/modules/products/repositories/product-suppliers-repository"
import {
  linkSupplierInputSchema,
  type LinkSupplierInput,
  type ProductSupplierLink,
} from "@/modules/products/schemas/product-supplier"

export class LinkProductSupplierUseCase {
  private readonly repository: ProductSuppliersRepository

  constructor(
    repository: ProductSuppliersRepository = new ProductSuppliersRepository(),
  ) {
    this.repository = repository
  }

  async execute(input: LinkSupplierInput): Promise<Result<ProductSupplierLink>> {
    const parsed = linkSupplierInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados do vínculo inválidos.")
    }

    const { variantId, supplierId, supplierSku, lastCost, leadTimeDays, isPreferred } =
      parsed.data

    const { data: link, error } = await this.repository.link({
      variant_id: variantId,
      supplier_id: supplierId,
      supplier_sku: supplierSku ?? null,
      last_cost: lastCost ?? null,
      lead_time_days: leadTimeDays ?? null,
      is_preferred: false,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!link) {
      return Err("Não foi possível vincular o fornecedor.")
    }

    if (isPreferred) {
      const { data: preferred, error: preferredError } =
        await this.repository.setPreferred(link.id)

      if (preferredError) {
        return Err(getSupabaseErrorMessage(preferredError))
      }

      return Ok(preferred ?? link)
    }

    return Ok(link)
  }
}
