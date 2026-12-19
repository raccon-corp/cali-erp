import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { roundQuantity } from "@/lib/money"
import { PromotionsRepository } from "@/modules/kits/repositories/promotions-repository"
import {
  type Promotion,
  updatePromotionInputSchema,
  type UpdatePromotionInput,
} from "@/modules/kits/schemas/promotion"

export class UpdatePromotionUseCase {
  private readonly repository: PromotionsRepository

  constructor(repository: PromotionsRepository = new PromotionsRepository()) {
    this.repository = repository
  }

  async execute(input: UpdatePromotionInput): Promise<Result<Promotion>> {
    const parsed = updatePromotionInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const data = parsed.data
    const actor = await getCurrentActor()

    const updated = await this.repository.update(
      data.id,
      {
        name: data.name,
        description: data.description ?? null,
        kind: data.kind,
        discount_type: data.discountType,
        value: data.value,
        min_quantity: data.minQuantity ?? 1,
        starts_at: data.startsAt ?? null,
        ends_at: data.endsAt ?? null,
        is_active: data.isActive ?? true,
        priority: data.priority ?? 0,
        max_uses: data.maxUses ?? null,
        max_uses_per_customer: data.maxUsesPerCustomer ?? null,
        stackable: data.stackable ?? false,
      },
      data.targets.map((target) => ({
        target_type: target.targetType,
        target_id: target.targetId,
      })),
      data.items.map((item) => ({
        role: item.role,
        variant_id: item.variantId ?? null,
        kit_id: item.kitId ?? null,
        quantity: roundQuantity(item.quantity ?? 1),
      })),
    )

    if (updated.error) {
      return Err(getSupabaseErrorMessage(updated.error))
    }

    if (!updated.data) {
      return Err("Promoção não encontrada.")
    }

    await registerActivity({
      action: "atualizar_promocao",
      module: "kits",
      entity: "promotion",
      entityId: updated.data.id,
      description: `Promoção ${updated.data.code} atualizada.`,
      userId: actor?.id ?? null,
    })

    return Ok(updated.data)
  }
}
