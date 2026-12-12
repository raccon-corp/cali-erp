import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PricingSettingsRepository } from "@/modules/pricing/repositories/pricing-settings-repository"
import {
  type PricingSettings,
  type PricingSettingsInput,
  pricingSettingsInputSchema,
} from "@/modules/pricing/schemas/pricing-settings"

export class UpdatePricingSettingsUseCase {
  private readonly repository: PricingSettingsRepository

  constructor(
    repository: PricingSettingsRepository = new PricingSettingsRepository(),
  ) {
    this.repository = repository
  }

  async execute(input: PricingSettingsInput): Promise<Result<PricingSettings>> {
    const parsed = pricingSettingsInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(
        parsed.error.issues[0]?.message ?? "Dados da configuração inválidos.",
      )
    }

    const actor = await getCurrentActor()

    const { data, error } = await this.repository.update({
      minMarginPercent: parsed.data.minMarginPercent,
      updatedBy: actor?.id ?? null,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Não foi possível salvar a configuração.")
    }

    return Ok(data)
  }
}
