import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { roundQuantity } from "@/lib/money"
import { PromotionsRepository } from "@/modules/kits/repositories/promotions-repository"
import {
  promotionInputSchema,
  type Promotion,
  type PromotionInput,
} from "@/modules/kits/schemas/promotion"

export class CreatePromotionUseCase {
  private readonly repository: PromotionsRepository

  constructor(repository: PromotionsRepository = new PromotionsRepository()) {
    this.repository = repository
  }

  async execute(input: PromotionInput): Promise<Result<Promotion>> {
    const parsed = promotionInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const data = parsed.data

    const codeResult = await this.repository.nextCode()

    if (codeResult.error) {
      return Err(getSupabaseErrorMessage(codeResult.error))
    }

    if (!codeResult.data) {
      return Err("Não foi possível gerar o código da promoção.")
    }

    const actor = await getCurrentActor()

    const created = await this.repository.create(
      {
        code: codeResult.data,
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
        created_by: actor?.id ?? null,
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

    if (created.error) {
      return Err(getSupabaseErrorMessage(created.error))
    }

    if (!created.data) {
      return Err("Não foi possível criar a promoção.")
    }

    await registerActivity({
      action: "criar_promocao",
      module: "kits",
      entity: "promotion",
      entityId: created.data.id,
      description: `Promoção ${created.data.code} criada.`,
      userId: actor?.id ?? null,
    })

    return Ok(created.data)
  }
}
