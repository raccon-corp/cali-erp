import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney, roundQuantity } from "@/lib/money"
import { KitsRepository } from "@/modules/kits/repositories/kits-repository"
import {
  type Kit,
  updateKitInputSchema,
  type UpdateKitInput,
} from "@/modules/kits/schemas/kit"

export class UpdateKitUseCase {
  private readonly repository: KitsRepository

  constructor(repository: KitsRepository = new KitsRepository()) {
    this.repository = repository
  }

  async execute(input: UpdateKitInput): Promise<Result<Kit>> {
    const parsed = updateKitInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const data = parsed.data

    const existing = await this.repository.findById(data.id)

    if (existing.error) {
      return Err(getSupabaseErrorMessage(existing.error))
    }

    if (!existing.data) {
      return Err("Kit não encontrado.")
    }

    const costs = await this.repository.loadAverageCosts(
      data.items.map((item) => item.variantId),
    )

    if (costs.error) {
      return Err(getSupabaseErrorMessage(costs.error))
    }

    const totalCost = roundMoney(
      data.items.reduce(
        (acc, item) => acc + (costs.data.get(item.variantId) ?? 0) * item.quantity,
        0,
      ),
    )

    const salePrice = roundMoney(data.salePrice)
    const minPrice = roundMoney(data.minPrice)
    const marginPercent = data.desiredMarginPercent ?? 0
    const markupPercent = data.markupPercent ?? 0

    const actor = await getCurrentActor()

    const updated = await this.repository.update(
      data.id,
      {
        name: data.name,
        description: data.description ?? null,
        sale_price: salePrice,
        min_price: minPrice,
        desired_margin_percent: marginPercent,
        markup_percent: markupPercent,
        pricing_mode: data.pricingMode,
        total_cost: totalCost,
        is_active: data.isActive ?? true,
      },
      data.items.map((item) => ({
        variant_id: item.variantId,
        quantity: roundQuantity(item.quantity),
      })),
    )

    if (updated.error) {
      return Err(getSupabaseErrorMessage(updated.error))
    }

    if (!updated.data) {
      return Err("Não foi possível atualizar o kit.")
    }

    const priceChanged =
      existing.data.salePrice !== salePrice ||
      existing.data.minPrice !== minPrice ||
      existing.data.totalCost !== totalCost ||
      existing.data.desiredMarginPercent !== marginPercent ||
      existing.data.markupPercent !== markupPercent

    if (priceChanged) {
      await this.repository.insertPriceHistory({
        kitId: data.id,
        salePrice,
        minPrice,
        totalCost,
        marginPercent,
        markupPercent,
        changedBy: actor?.id ?? null,
      })
    }

    await registerActivity({
      action: "atualizar_kit",
      module: "kits",
      entity: "kit",
      entityId: updated.data.id,
      description: `Kit ${updated.data.code} atualizado.`,
      userId: actor?.id ?? null,
    })

    return Ok(updated.data)
  }
}
