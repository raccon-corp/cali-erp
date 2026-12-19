import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { roundQuantity } from "@/modules/inventory/lib/stock-calculator"
import { StockItemsRepository } from "@/modules/inventory/repositories/stock-items-repository"
import { StockLocationsRepository } from "@/modules/inventory/repositories/stock-locations-repository"
import type { StockSummary } from "@/modules/inventory/schemas/stock-summary"

export class GetStockSummaryUseCase {
  private readonly itemsRepository: StockItemsRepository
  private readonly locationsRepository: StockLocationsRepository

  constructor(
    itemsRepository: StockItemsRepository = new StockItemsRepository(),
    locationsRepository: StockLocationsRepository = new StockLocationsRepository(),
  ) {
    this.itemsRepository = itemsRepository
    this.locationsRepository = locationsRepository
  }

  async execute(): Promise<Result<StockSummary>> {
    const [summaryResult, locationsResult] = await Promise.all([
      this.itemsRepository.getSummaryRows(),
      this.locationsRepository.list(),
    ])

    if (summaryResult.error) {
      return Err(getSupabaseErrorMessage(summaryResult.error))
    }

    if (locationsResult.error) {
      return Err(getSupabaseErrorMessage(locationsResult.error))
    }

    let totalQuantity = 0
    let totalValue = 0
    let reservedQuantity = 0
    let belowMinimumCount = 0

    const quantityByVariant = new Map<string, { quantity: number; minStock: number }>()

    for (const row of summaryResult.data) {
      totalQuantity += row.quantity
      totalValue += row.total_value
      reservedQuantity += row.reserved_quantity

      const min = row.product_variants?.min_stock ?? 0
      const current = quantityByVariant.get(row.variant_id) ?? {
        quantity: 0,
        minStock: min,
      }

      current.quantity += row.quantity
      quantityByVariant.set(row.variant_id, current)
    }

    for (const { quantity, minStock } of quantityByVariant.values()) {
      if (minStock > 0 && roundQuantity(quantity) < minStock) {
        belowMinimumCount++
      }
    }

    const activeLocationsCount = (locationsResult.data ?? []).filter(
      (location) => location.isActive,
    ).length

    return Ok({
      totalQuantity: roundQuantity(totalQuantity),
      totalValue,
      reservedQuantity: roundQuantity(reservedQuantity),
      belowMinimumCount,
      activeLocationsCount,
    })
  }
}
