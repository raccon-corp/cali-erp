import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { StockTransfersRepository } from "@/modules/inventory/repositories/stock-transfers-repository"
import type { StockTransferDetail } from "@/modules/inventory/schemas/stock-transfer"

export class GetStockTransferDetailUseCase {
  private readonly repository: StockTransfersRepository

  constructor(
    repository: StockTransfersRepository = new StockTransfersRepository(),
  ) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<StockTransferDetail>> {
    const { data, error } = await this.repository.findDetail(id)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Transferência não encontrada.")
    }

    return Ok(data)
  }
}
