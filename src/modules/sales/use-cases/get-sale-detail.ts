import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { SalesRepository } from "@/modules/sales/repositories/sales-repository"
import type { SaleDetail } from "@/modules/sales/schemas/sale"

export class GetSaleDetailUseCase {
  private readonly repository: SalesRepository

  constructor(repository: SalesRepository = new SalesRepository()) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<SaleDetail>> {
    const { data, error } = await this.repository.findById(id)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Venda não encontrada.")
    }

    return Ok(data)
  }
}
