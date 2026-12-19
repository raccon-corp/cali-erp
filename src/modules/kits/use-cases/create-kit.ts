import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney, roundQuantity } from "@/lib/money"
import { KitsRepository } from "@/modules/kits/repositories/kits-repository"
import {
  kitInputSchema,
  type Kit,
  type KitInput,
} from "@/modules/kits/schemas/kit"

export class CreateKitUseCase {
  private readonly repository: KitsRepository

  constructor(repository: KitsRepository = new KitsRepository()) {
    this.repository = repository
  }

  async execute(input: KitInput): Promise<Result<Kit>> {
    const parsed = kitInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const data = parsed.data

    const codeResult = await this.repository.nextCode()

    if (codeResult.error) {
      return Err(getSupabaseErrorMessage(codeResult.error))
    }

    if (!codeResult.data) {
      return Err("Não foi possível gerar o código do kit.")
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

    const actor = await getCurrentActor()

    const created = await this.repository.create(
      {
        code: codeResult.data,
        name: data.name,
        description: data.description ?? null,
        sale_price: roundMoney(data.salePrice),
        min_price: roundMoney(data.minPrice),
        desired_margin_percent: data.desiredMarginPercent ?? 0,
        markup_percent: data.markupPercent ?? 0,
        pricing_mode: data.pricingMode,
        total_cost: totalCost,
        is_active: data.isActive ?? true,
        created_by: actor?.id ?? null,
      },
      data.items.map((item) => ({
        variant_id: item.variantId,
        quantity: roundQuantity(item.quantity),
      })),
    )

    if (created.error) {
      return Err(getSupabaseErrorMessage(created.error))
    }

    if (!created.data) {
      return Err("Não foi possível criar o kit.")
    }

    await registerActivity({
      action: "criar_kit",
      module: "kits",
      entity: "kit",
      entityId: created.data.id,
      description: `Kit ${created.data.code} criado.`,
      userId: actor?.id ?? null,
    })

    return Ok(created.data)
  }
}
