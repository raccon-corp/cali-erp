import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PricingSettingsRepository } from "@/modules/pricing/repositories/pricing-settings-repository"
import type { PricingSettings } from "@/modules/pricing/schemas/pricing-settings"

const FALLBACK_SETTINGS: PricingSettings = {
  minMarginPercent: 0,
  updatedAt: "",
}

export class GetPricingSettingsUseCase {
  private readonly repository: PricingSettingsRepository

  constructor(
    repository: PricingSettingsRepository = new PricingSettingsRepository(),
  ) {
    this.repository = repository
  }

  async execute(): Promise<Result<PricingSettings>> {
    const { data, error } = await this.repository.get()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(data ?? FALLBACK_SETTINGS)
  }
}
