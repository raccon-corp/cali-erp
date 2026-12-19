import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { InventoryCountsRepository } from "@/modules/inventory-counts/repositories/inventory-counts-repository"
import type {
  InventoryCountFilters,
  InventoryCountListItem,
} from "@/modules/inventory-counts/schemas/inventory-count"

export class ListInventoryCountsUseCase {
  private readonly repository: InventoryCountsRepository

  constructor(
    repository: InventoryCountsRepository = new InventoryCountsRepository(),
  ) {
    this.repository = repository
  }

  async execute(
    filters: InventoryCountFilters,
  ): Promise<Result<{ items: InventoryCountListItem[]; total: number }>> {
    const { data, total, error } = await this.repository.list(filters)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total })
  }
}
