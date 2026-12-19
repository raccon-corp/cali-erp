import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import type { Json } from "@/infra/supabase/database.types"
import { Err, Ok, type Result } from "@/lib/result"
import { InventoryCountsRepository } from "@/modules/inventory-counts/repositories/inventory-counts-repository"

export class ApproveInventoryCountUseCase {
  private readonly repository: InventoryCountsRepository

  constructor(
    repository: InventoryCountsRepository = new InventoryCountsRepository(),
  ) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<{ countId: string }>> {
    const statusResult = await this.repository.findStatus(id)

    if (statusResult.error) {
      return Err(getSupabaseErrorMessage(statusResult.error))
    }

    if (!statusResult.data) {
      return Err("Inventário não encontrado.")
    }

    if (statusResult.data !== "review") {
      return Err("Somente inventários em revisão podem ser aprovados.")
    }

    const actor = await getCurrentActor()

    const payload: Json = {
      count_id: id,
      approved_by: actor?.id ?? null,
    }

    const result = await this.repository.approve(payload)

    if (result.error) {
      return result
    }

    await registerActivity({
      action: "aprovar_inventario",
      module: "inventory",
      entity: "inventory_count",
      entityId: id,
      description: "Ajustes de inventário aprovados e aplicados ao estoque.",
      userId: actor?.id ?? null,
    })

    return Ok(result.data)
  }
}
