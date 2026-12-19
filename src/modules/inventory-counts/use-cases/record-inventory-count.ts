import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { Err, Ok, type Result } from "@/lib/result"
import { roundQuantity } from "@/lib/money"
import { InventoryCountsRepository } from "@/modules/inventory-counts/repositories/inventory-counts-repository"
import {
  recordInventoryCountInputSchema,
  type RecordInventoryCountInput,
} from "@/modules/inventory-counts/schemas/inventory-count"

export class RecordInventoryCountUseCase {
  private readonly repository: InventoryCountsRepository

  constructor(
    repository: InventoryCountsRepository = new InventoryCountsRepository(),
  ) {
    this.repository = repository
  }

  async execute(
    input: RecordInventoryCountInput,
  ): Promise<Result<{ countId: string }>> {
    const parsed = recordInventoryCountInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados da contagem inválidos.")
    }

    const data = parsed.data

    const detail = await this.repository.findById(data.countId)

    if (detail.error) {
      return Err(getSupabaseErrorMessage(detail.error))
    }

    if (!detail.data) {
      return Err("Inventário não encontrado.")
    }

    if (detail.data.status !== "counting") {
      return Err("Somente inventários em contagem podem receber lançamentos.")
    }

    const expectedByItemId = new Map(
      detail.data.items.map((item) => [item.id, item.expectedQuantity]),
    )

    const actor = await getCurrentActor()

    const records = data.items.map((item) => {
      const expectedQuantity = expectedByItemId.get(item.countItemId) ?? 0

      return {
        countItemId: item.countItemId,
        variantId: item.variantId,
        quantity: roundQuantity(item.quantity),
        expectedQuantity,
      }
    })

    const { error } = await this.repository.recordEntries(
      data.countId,
      records,
      actor?.id ?? null,
      data.notes ?? null,
    )

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ countId: data.countId })
  }
}
