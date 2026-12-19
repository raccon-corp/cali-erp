import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { Err, type Result } from "@/lib/result"
import type { Json } from "@/infra/supabase/database.types"
import { SalesRepository } from "@/modules/sales/repositories/sales-repository"
import { cancelSaleInputSchema, type CancelSaleInput } from "@/modules/sales/schemas/confirm-sale"

export class CancelSaleUseCase {
  private readonly repository: SalesRepository

  constructor(repository: SalesRepository = new SalesRepository()) {
    this.repository = repository
  }

  async execute(input: CancelSaleInput): Promise<Result<{ saleId: string }>> {
    const parsed = cancelSaleInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const actor = await getCurrentActor()

    const payload: Json = {
      sale_id: parsed.data.saleId,
      reason: parsed.data.reason,
      user_id: actor?.id ?? null,
    }

    const result = await this.repository.cancel(payload)

    if (result.error) {
      return result
    }

    await registerActivity({
      action: "cancelar_venda",
      module: "sales",
      entity: "sale",
      entityId: result.data.saleId,
      description: `Venda cancelada: ${parsed.data.reason}`,
      userId: actor?.id ?? null,
    })

    return result
  }
}
