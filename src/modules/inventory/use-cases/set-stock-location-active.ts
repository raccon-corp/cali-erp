import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { StockItemsRepository } from "@/modules/inventory/repositories/stock-items-repository"
import { StockLocationsRepository } from "@/modules/inventory/repositories/stock-locations-repository"
import type { StockLocation } from "@/modules/inventory/schemas/stock-location"

export class SetStockLocationActiveUseCase {
  private readonly repository: StockLocationsRepository
  private readonly itemsRepository: StockItemsRepository

  constructor(
    repository: StockLocationsRepository = new StockLocationsRepository(),
    itemsRepository: StockItemsRepository = new StockItemsRepository(),
  ) {
    this.repository = repository
    this.itemsRepository = itemsRepository
  }

  async execute(id: string, isActive: boolean): Promise<Result<StockLocation>> {
    if (isActive) {
      const ensure = await this.itemsRepository.ensureForLocation(id)

      if (ensure.error) {
        return Err(getSupabaseErrorMessage(ensure.error))
      }
    } else {
      const sums = await this.itemsRepository.sumQuantityAndReservedByLocation(id)

      if (sums.error) {
        return Err(getSupabaseErrorMessage(sums.error))
      }

      if (sums.data.quantity > 0 || sums.data.reservedQuantity > 0) {
        return Err("Não é possível desativar um local com saldo em estoque.")
      }
    }

    const { data, error } = await this.repository.setActive(id, isActive)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Local não encontrado.")
    }

    return Ok(data)
  }
}
