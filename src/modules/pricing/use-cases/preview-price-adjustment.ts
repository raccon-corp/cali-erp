import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { computePriceAdjustment } from "@/modules/pricing/lib/pricing-calculator"
import { PricingSettingsRepository } from "@/modules/pricing/repositories/pricing-settings-repository"
import { VariantPricingRepository } from "@/modules/pricing/repositories/variant-pricing-repository"
import {
  type PriceAdjustmentInput,
  type PriceAdjustmentPreview,
  priceAdjustmentInputSchema,
} from "@/modules/pricing/schemas/price-adjustment"

export class PreviewPriceAdjustmentUseCase {
  private readonly repository: VariantPricingRepository
  private readonly settingsRepository: PricingSettingsRepository

  constructor(
    repository: VariantPricingRepository = new VariantPricingRepository(),
    settingsRepository: PricingSettingsRepository = new PricingSettingsRepository(),
  ) {
    this.repository = repository
    this.settingsRepository = settingsRepository
  }

  async execute(input: PriceAdjustmentInput): Promise<Result<PriceAdjustmentPreview>> {
    const parsed = priceAdjustmentInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados do reajuste inválidos.")
    }

    const settings = await this.settingsRepository.get()

    if (settings.error) {
      return Err(getSupabaseErrorMessage(settings.error))
    }

    const minMarginPercent = settings.data?.minMarginPercent ?? 0

    const { scope, categoryId, variantIds } = parsed.data

    const { data: variants, error } = await this.repository.listForAdjustment({
      scope,
      categoryId: categoryId ?? null,
      variantIds,
      minMarginPercent,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (variants.length === 0) {
      return Err("Nenhuma variação encontrada para o reajuste.")
    }

    const items = variants.map((variant) => {
      const result = computePriceAdjustment(
        {
          oldSalePrice: variant.salePrice,
          oldMinPrice: variant.minPrice,
          suggestedPrice: variant.suggestedPrice,
          purchaseCost: variant.purchaseCost,
          additionalCost: variant.additionalCost,
          taxRate: variant.taxRate,
          marginPercent: variant.desiredMarginPercent,
          markupPercent: variant.markupPercent,
          pricingMode: variant.pricingMode,
        },
        parsed.data.calculationMode,
        parsed.data.valueType,
        parsed.data.value,
        minMarginPercent,
      )

      return {
        variantId: variant.variantId,
        productName: variant.productName,
        sku: variant.sku,
        attributes: variant.attributes,
        oldSalePrice: variant.salePrice,
        newSalePrice: result.newSalePrice,
        oldMinPrice: variant.minPrice,
        newMinPrice: result.newMinPrice,
        suggestedPrice: result.suggestedPrice,
        invalid: result.invalid,
        message: result.message,
      }
    })

    const validCount = items.filter((item) => !item.invalid).length
    const invalidCount = items.length - validCount

    return Ok({ items, validCount, invalidCount })
  }
}
