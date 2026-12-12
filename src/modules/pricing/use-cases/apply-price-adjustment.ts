import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { computePriceAdjustment } from "@/modules/pricing/lib/pricing-calculator"
import { PriceAdjustmentsRepository } from "@/modules/pricing/repositories/price-adjustments-repository"
import { PricingSettingsRepository } from "@/modules/pricing/repositories/pricing-settings-repository"
import { VariantPricingRepository } from "@/modules/pricing/repositories/variant-pricing-repository"
import {
  type PriceAdjustmentApplyResult,
  type PriceAdjustmentInput,
  priceAdjustmentInputSchema,
} from "@/modules/pricing/schemas/price-adjustment"

export class ApplyPriceAdjustmentUseCase {
  private readonly repository: PriceAdjustmentsRepository
  private readonly variantRepository: VariantPricingRepository
  private readonly settingsRepository: PricingSettingsRepository

  constructor(
    repository: PriceAdjustmentsRepository = new PriceAdjustmentsRepository(),
    variantRepository: VariantPricingRepository = new VariantPricingRepository(),
    settingsRepository: PricingSettingsRepository = new PricingSettingsRepository(),
  ) {
    this.repository = repository
    this.variantRepository = variantRepository
    this.settingsRepository = settingsRepository
  }

  async execute(
    input: PriceAdjustmentInput,
  ): Promise<Result<PriceAdjustmentApplyResult>> {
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

    const { data: variants, error } = await this.variantRepository.listForAdjustment(
      {
        scope,
        categoryId: categoryId ?? null,
        variantIds,
        minMarginPercent,
      },
    )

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

      if (result.invalid) {
        return {
          variant,
          error: result.message ?? "Item inválido.",
        }
      }

      return {
        variant,
        result,
        error: null,
      }
    })

    const invalid = items.filter((item) => item.error !== null)

    if (invalid.length > 0) {
      return Err(
        `${invalid.length} variação(ões) não podem ser reajustadas: ${invalid[0]?.error}. Ajuste os parâmetros e tente novamente.`,
      )
    }

    const actor = await getCurrentActor()

    if (!actor) {
      return Err("Não foi possível identificar o usuário.")
    }

    const p_adjustment = {
      description: parsed.data.description,
      scope: parsed.data.scope,
      category_id: parsed.data.scope === "category" ? parsed.data.categoryId : "",
      discount_type: parsed.data.valueType,
      value: parsed.data.value,
      reason: parsed.data.reason ?? "",
      calculation_mode: parsed.data.calculationMode,
      applied_by: actor.id,
    }

    const p_items = items.map(({ variant, result }) => ({
      variant_id: variant.variantId,
      old_sale_price: variant.salePrice,
      new_sale_price: result.newSalePrice,
      old_min_price: variant.minPrice,
      new_min_price: result.newMinPrice,
      suggested_price: result.suggestedPrice,
      purchase_cost: variant.purchaseCost,
      additional_cost: variant.additionalCost,
      tax_rate: variant.taxRate,
      margin_percent: variant.desiredMarginPercent,
      markup_percent: variant.markupPercent,
      pricing_mode: variant.pricingMode,
    }))

    const { data: adjustmentId, error: applyError } = await this.repository.create(
      p_adjustment,
      p_items,
    )

    if (applyError) {
      return Err(getSupabaseErrorMessage(applyError))
    }

    if (!adjustmentId) {
      return Err("Não foi possível aplicar o reajuste.")
    }

    return Ok({ adjustmentId, appliedCount: p_items.length })
  }
}
