import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { roundQuantity } from "@/lib/money"
import { InventoryCountsRepository } from "@/modules/inventory-counts/repositories/inventory-counts-repository"
import {
  inventoryCountInputSchema,
  type InventoryCountInput,
} from "@/modules/inventory-counts/schemas/inventory-count"

export class CreateInventoryCountUseCase {
  private readonly repository: InventoryCountsRepository

  constructor(
    repository: InventoryCountsRepository = new InventoryCountsRepository(),
  ) {
    this.repository = repository
  }

  async execute(
    input: InventoryCountInput,
  ): Promise<Result<{ id: string; code: string }>> {
    const parsed = inventoryCountInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados do inventário inválidos.")
    }

    const data = parsed.data

    const codeResult = await this.repository.nextCode()

    if (codeResult.error) {
      return Err(getSupabaseErrorMessage(codeResult.error))
    }

    if (!codeResult.data) {
      return Err("Não foi possível gerar o código do inventário.")
    }

    const variantIds =
      data.type === "partial" ? (data.variantIds ?? []) : null

    const stockResult = await this.repository.listStockItems(
      data.locationId,
      variantIds,
    )

    if (stockResult.error) {
      return Err(getSupabaseErrorMessage(stockResult.error))
    }

    if (stockResult.data.length === 0) {
      return Err("Não há itens em estoque para o escopo informado.")
    }

    const actor = await getCurrentActor()

    const { data: created, error } = await this.repository.create(
      {
        code: codeResult.data,
        location_id: data.locationId,
        type: data.type,
        status: "draft",
        blind_count: data.blindCount ?? false,
        notes: data.notes ?? null,
        created_by: actor?.id ?? null,
      },
      stockResult.data.map((item) => ({
        variant_id: item.variant_id,
        expected_quantity: roundQuantity(item.quantity),
      })),
    )

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!created) {
      return Err("Não foi possível criar o inventário.")
    }

    await registerActivity({
      action: "criar_inventario",
      module: "inventory",
      entity: "inventory_count",
      entityId: created.id,
      description: `Inventário ${created.code} criado.`,
      userId: actor?.id ?? null,
    })

    return Ok(created)
  }
}
