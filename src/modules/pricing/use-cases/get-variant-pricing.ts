import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PricingSettingsRepository } from "@/modules/pricing/repositories/pricing-settings-repository"
import { VariantPricingRepository } from "@/modules/pricing/repositories/variant-pricing-repository"
import type { VariantPricing } from "@/modules/pricing/schemas/variant-pricing"

export class GetVariantPricingUseCase {
  private readonly repository: VariantPricingRepository
  private readonly settingsRepository: PricingSettingsRepository

  constructor(
    repository: VariantPricingRepository = new VariantPricingRepository(),
    settingsRepository: PricingSettingsRepository = new PricingSettingsRepository(),
  ) {
    this.repository = repository
    this.settingsRepository = settingsRepository
  }

  async execute(variantId: string): Promise<Result<VariantPricing>> {
    if (!variantId) {
      return Err("Informe a variação.")
    }

    const settings = await this.settingsRepository.get()

    if (settings.error) {
      return Err(getSupabaseErrorMessage(settings.error))
    }

    const minMarginPercent = settings.data?.minMarginPercent ?? 0

    const { data, error } = await this.repository.findById(
      variantId,
      minMarginPercent,
    )

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Variação não encontrada.")
    }

    return Ok(data)
  }
}
