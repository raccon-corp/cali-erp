import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { InventoryCountsRepository } from "@/modules/inventory-counts/repositories/inventory-counts-repository"
import type { InventoryCountDetail } from "@/modules/inventory-counts/schemas/inventory-count"

export class GetInventoryCountUseCase {
  private readonly repository: InventoryCountsRepository

  constructor(
    repository: InventoryCountsRepository = new InventoryCountsRepository(),
  ) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<InventoryCountDetail>> {
    const { data, error } = await this.repository.findById(id)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Inventário não encontrado.")
    }

    return Ok(data)
  }
}
