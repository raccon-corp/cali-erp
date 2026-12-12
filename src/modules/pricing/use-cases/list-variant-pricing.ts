import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PricingSettingsRepository } from "@/modules/pricing/repositories/pricing-settings-repository"
import { VariantPricingRepository } from "@/modules/pricing/repositories/variant-pricing-repository"
import {
  pricingFiltersSchema,
  type PricingFilters,
} from "@/modules/pricing/schemas/pricing-filters"
import type { VariantPricingListResult } from "@/modules/pricing/schemas/variant-pricing"

export class ListVariantPricingUseCase {
  private readonly repository: VariantPricingRepository
  private readonly settingsRepository: PricingSettingsRepository

  constructor(
    repository: VariantPricingRepository = new VariantPricingRepository(),
    settingsRepository: PricingSettingsRepository = new PricingSettingsRepository(),
  ) {
    this.repository = repository
    this.settingsRepository = settingsRepository
  }

  async execute(filters: PricingFilters): Promise<Result<VariantPricingListResult>> {
    const parsed = pricingFiltersSchema.safeParse(filters)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Filtros inválidos.")
    }

    const settings = await this.settingsRepository.get()

    if (settings.error) {
      return Err(getSupabaseErrorMessage(settings.error))
    }

    const minMarginPercent = settings.data?.minMarginPercent ?? 0

    const { search, categoryId, status, page, pageSize } = parsed.data

    const { data, total, error } = await this.repository.list({
      search,
      categoryId,
      status,
      minMarginPercent,
      page,
      pageSize,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total, page, pageSize })
  }
}
