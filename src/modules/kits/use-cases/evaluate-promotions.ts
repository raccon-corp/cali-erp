import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney } from "@/lib/money"
import { PromotionsRepository } from "@/modules/kits/repositories/promotions-repository"
import type { PromotionItem } from "@/modules/kits/schemas/promotion"
import {
  type EvaluationCartLine,
  type EvaluationInput,
  type PromotionApplication,
  type PromotionLineApplication,
} from "@/modules/kits/schemas/promotion-evaluation"

type PromoWithDetails = Awaited<
  ReturnType<PromotionsRepository["listActiveForEvaluation"]>
>["data"][number]

/**
 * Avalia as promoções aplicáveis a um carrinho (RN-011).
 * Respeita vigência, status ativo, prioridade e limites de uso.
 * Por padrão as promoções não se empilham: apenas a de maior prioridade
 * é aplicada, exceto quando marcada como "stackable".
 */
export class EvaluatePromotionsUseCase {
  private readonly repository: PromotionsRepository

  constructor(repository: PromotionsRepository = new PromotionsRepository()) {
    this.repository = repository
  }

  async execute(input: EvaluationInput): Promise<Result<PromotionApplication[]>> {
    const { data, error } = await this.repository.listActiveForEvaluation()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    const categoryByLine = await this.resolveCategories(input.lines)

    const applied: PromotionApplication[] = []

    for (const promo of data) {
      if (!this.withinLimits(promo, input.customerId)) {
        continue
      }

      const matched = this.matchLines(promo, input.lines, categoryByLine)

      if (!this.isApplicable(promo, matched)) {
        continue
      }

      const application = this.buildApplication(promo, matched)

      if (application.discountAmount <= 0) {
        continue
      }

      applied.push(application)

      if (!promo.promotion.stackable) {
        break
      }
    }

    return Ok(applied)
  }

  private withinLimits(promo: PromoWithDetails, customerId: string | null): boolean {
    const { promotion, usageCount, usageByCustomer } = promo

    if (promotion.maxUses != null && usageCount >= promotion.maxUses) {
      return false
    }

    if (
      promotion.maxUsesPerCustomer != null &&
      customerId &&
      (usageByCustomer.get(customerId) ?? 0) >= promotion.maxUsesPerCustomer
    ) {
      return false
    }

    return true
  }

  private async resolveCategories(
    lines: EvaluationCartLine[],
  ): Promise<Map<string, string>> {
    const map = new Map<string, string>()

    const variantIds = lines
      .filter((line) => line.itemType === "variant" && line.variantId)
      .map((line) => line.variantId!)

    for (const line of lines) {
      if (line.categoryId) {
        map.set(line.lineKey, line.categoryId)
      }
    }

    if (variantIds.length === 0) {
      return map
    }

    const { data, error } = await this.repository.loadVariantCategories(variantIds)

    if (error) {
      return map
    }

    const categoryByVariant = data

    for (const line of lines) {
      if (line.itemType === "variant" && line.variantId) {
        const categoryId = categoryByVariant.get(line.variantId)
        if (categoryId) {
          map.set(line.lineKey, categoryId)
        }
      }
    }

    return map
  }

  private matchLines(
    promo: PromoWithDetails,
    lines: EvaluationCartLine[],
    categoryByLine: Map<string, string>,
  ): EvaluationCartLine[] {
    return lines.filter((line) =>
      promo.targets.some((target) => {
        if (target.targetType === "variant") {
          return line.itemType === "variant" && line.variantId === target.targetId
        }
        if (target.targetType === "kit") {
          return line.itemType === "kit" && line.kitId === target.targetId
        }
        return categoryByLine.get(line.lineKey) === target.targetId
      }),
    )
  }

  private isApplicable(
    promo: PromoWithDetails,
    matched: EvaluationCartLine[],
  ): boolean {
    if (matched.length === 0) {
      return false
    }

    if (promo.promotion.kind === "quantity_discount") {
      const totalQty = matched.reduce((acc, line) => acc + line.quantity, 0)
      return totalQty >= promo.promotion.minQuantity
    }

    const required = promo.items.filter((item) => item.role === "required")

    if (required.length === 0) {
      return matched.length > 0
    }

    return required.every((item) => this.satisfiesRequired(item, matched))
  }

  private satisfiesRequired(
    item: PromotionItem,
    matched: EvaluationCartLine[],
  ): boolean {
    return matched.some((line) => {
      if (item.variantId) {
        return line.itemType === "variant" && line.variantId === item.variantId && line.quantity >= item.quantity
      }
      if (item.kitId) {
        return line.itemType === "kit" && line.kitId === item.kitId && line.quantity >= item.quantity
      }
      return false
    })
  }

  private buildApplication(
    promo: PromoWithDetails,
    matched: EvaluationCartLine[],
  ): PromotionApplication {
    const { promotion } = promo

    const lines: PromotionLineApplication[] = matched.map((line) => {
      const lineTotal = roundMoney(line.unitPrice * line.quantity)

      let discount = 0

      if (promotion.discountType === "percentage") {
        discount = roundMoney((lineTotal * promotion.value) / 100)
      }

      return {
        lineKey: line.lineKey,
        discountAmount: discount,
        originalUnitPrice: line.unitPrice,
      }
    })

    if (promotion.discountType === "value") {
      this.distributeFixedValue(lines, matched, promotion.value)
    }

    const discountAmount = roundMoney(
      lines.reduce((acc, line) => acc + line.discountAmount, 0),
    )

    return {
      promotionId: promotion.id,
      promotionCode: promotion.code,
      promotionName: promotion.name,
      discountType: promotion.discountType,
      value: promotion.value,
      discountAmount,
      lines,
    }
  }

  private distributeFixedValue(
    lines: PromotionLineApplication[],
    matched: EvaluationCartLine[],
    value: number,
  ): void {
    const totals = new Map<string, number>()
    let grandTotal = 0

    for (const line of matched) {
      const total = roundMoney(line.unitPrice * line.quantity)
      totals.set(line.lineKey, total)
      grandTotal += total
    }

    if (grandTotal <= 0) {
      return
    }

    const remaining = Math.min(value, grandTotal)
    let allocated = 0

    for (let index = 0; index < lines.length; index++) {
      const line = lines[index]
      const total = totals.get(line.lineKey) ?? 0

      if (index === lines.length - 1) {
        line.discountAmount = roundMoney(remaining - allocated)
      } else {
        line.discountAmount = roundMoney((remaining * total) / grandTotal)
        allocated += line.discountAmount
      }
    }
  }
}
