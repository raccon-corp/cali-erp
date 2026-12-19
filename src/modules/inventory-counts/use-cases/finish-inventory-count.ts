import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { InventoryCountsRepository } from "@/modules/inventory-counts/repositories/inventory-counts-repository"

export class FinishInventoryCountUseCase {
  private readonly repository: InventoryCountsRepository

  constructor(
    repository: InventoryCountsRepository = new InventoryCountsRepository(),
  ) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<{ id: string }>> {
    const statusResult = await this.repository.findStatus(id)

    if (statusResult.error) {
      return Err(getSupabaseErrorMessage(statusResult.error))
    }

    if (!statusResult.data) {
      return Err("Inventário não encontrado.")
    }

    if (statusResult.data !== "counting") {
      return Err("Somente inventários em contagem podem ser finalizados.")
    }

    const { error } = await this.repository.update(id, {
      status: "review",
      completed_at: new Date().toISOString(),
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ id })
  }
}
