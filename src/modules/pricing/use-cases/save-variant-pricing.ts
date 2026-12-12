import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { calculatePricing } from "@/modules/pricing/lib/pricing-calculator"
import { PriceHistoryRepository } from "@/modules/pricing/repositories/price-history-repository"
import { PricingSettingsRepository } from "@/modules/pricing/repositories/pricing-settings-repository"
import { TaxesRepository } from "@/modules/pricing/repositories/taxes-repository"
import { VariantPricingRepository } from "@/modules/pricing/repositories/variant-pricing-repository"
import {
  type SaveVariantPricingInput,
  saveVariantPricingInputSchema,
} from "@/modules/pricing/schemas/variant-pricing"

export class SaveVariantPricingUseCase {
  private readonly repository: VariantPricingRepository
  private readonly settingsRepository: PricingSettingsRepository
  private readonly taxesRepository: TaxesRepository
  private readonly historyRepository: PriceHistoryRepository

  constructor(
    repository: VariantPricingRepository = new VariantPricingRepository(),
    settingsRepository: PricingSettingsRepository = new PricingSettingsRepository(),
    taxesRepository: TaxesRepository = new TaxesRepository(),
    historyRepository: PriceHistoryRepository = new PriceHistoryRepository(),
  ) {
    this.repository = repository
    this.settingsRepository = settingsRepository
    this.taxesRepository = taxesRepository
    this.historyRepository = historyRepository
  }

  async execute(
    input: SaveVariantPricingInput,
  ): Promise<Result<{ variantId: string }>> {
    const parsed = saveVariantPricingInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados de precificação inválidos.")
    }

    const { variantId, taxId, pricingMode, marginPercent, markupPercent } =
      parsed.data

    const settings = await this.settingsRepository.get()

    if (settings.error) {
      return Err(getSupabaseErrorMessage(settings.error))
    }

    const minMarginPercent = settings.data?.minMarginPercent ?? 0

    const existing = await this.repository.findById(variantId, minMarginPercent)

    if (existing.error) {
      return Err(getSupabaseErrorMessage(existing.error))
    }

    if (!existing.data) {
      return Err("Variação não encontrada.")
    }

    let taxRate = 0

    if (taxId) {
      const tax = await this.taxesRepository.findById(taxId)

      if (tax.error) {
        return Err(getSupabaseErrorMessage(tax.error))
      }

      if (!tax.data) {
        return Err("Imposto não encontrado.")
      }

      if (!tax.data.isActive) {
        return Err("O imposto selecionado está inativo.")
      }

      taxRate = tax.data.rate
    }

    const variant = existing.data

    const pricing = calculatePricing({
      purchaseCost: variant.purchaseCost,
      additionalCost: variant.additionalCost,
      taxPercent: taxRate,
      minMarginPercent,
      marginPercent: marginPercent ?? 0,
      markupPercent: markupPercent ?? 0,
      mode: pricingMode,
    })

    const suggestedPrice = pricing.suggestedPrice
    const floor = pricing.minPrice

    if (variant.purchaseCost + variant.additionalCost > 0 && suggestedPrice < floor) {
      return Err("A margem desejada é inferior à margem mínima configurada.")
    }

    const effectiveMinPrice = Math.max(floor, parsed.data.minPrice ?? floor)
    const salePrice =
      parsed.data.salePrice > 0 ? parsed.data.salePrice : suggestedPrice

    if (salePrice < effectiveMinPrice) {
      return Err("O preço de venda não pode ser menor que o preço mínimo.")
    }

    const actor = await getCurrentActor()

    const { error: updateError } = await this.repository.updatePricing(
      variantId,
      {
        tax_id: taxId,
        tax_rate: taxRate,
        pricing_mode: pricingMode,
        desired_margin_percent: pricing.marginPercent,
        markup_percent: pricing.markupPercent,
        suggested_price: suggestedPrice,
        sale_price: salePrice,
        min_price: effectiveMinPrice,
      },
    )

    if (updateError) {
      return Err(getSupabaseErrorMessage(updateError))
    }

    const { error: historyError } = await this.historyRepository.create({
      variant_id: variantId,
      purchase_cost: variant.purchaseCost,
      additional_cost: variant.additionalCost,
      tax_rate: taxRate,
      margin_percent: pricing.marginPercent,
      markup_percent: pricing.markupPercent,
      suggested_price: suggestedPrice,
      sale_price: salePrice,
      min_price: effectiveMinPrice,
      pricing_mode: pricingMode,
      source: "manual",
      changed_by: actor?.id ?? null,
      effective_at: new Date().toISOString(),
    })

    if (historyError) {
      return Err(getSupabaseErrorMessage(historyError))
    }

    return Ok({ variantId })
  }
}
