import type {
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import type { VariantInput } from "@/modules/products/schemas/variant"

export function hasCost(variant: VariantInput): boolean {
  return variant.purchaseCost > 0 || variant.additionalCost > 0
}

export function toVariantInsert(
  variant: VariantInput,
): Omit<TablesInsert<"product_variants">, "product_id"> {
  return {
    sku: variant.sku,
    barcode: variant.barcode ?? null,
    color: variant.color ?? null,
    size: variant.size ?? null,
    model: variant.model ?? null,
    purchase_cost: variant.purchaseCost,
    additional_cost: variant.additionalCost,
    min_stock: variant.minStock,
    max_stock: variant.maxStock,
    weight_kg: variant.weightKg ?? null,
    is_active: variant.isActive ?? true,
  }
}

export function toVariantPatch(
  variant: VariantInput,
): TablesUpdate<"product_variants"> {
  const patch: TablesUpdate<"product_variants"> = {
    sku: variant.sku,
    barcode: variant.barcode ?? null,
    color: variant.color ?? null,
    size: variant.size ?? null,
    model: variant.model ?? null,
    purchase_cost: variant.purchaseCost,
    additional_cost: variant.additionalCost,
    min_stock: variant.minStock,
    max_stock: variant.maxStock,
    weight_kg: variant.weightKg ?? null,
  }

  if (variant.isActive !== undefined) {
    patch.is_active = variant.isActive
  }

  return patch
}

export type PriceHistorySnapshot = {
  purchaseCost: number
  additionalCost: number
  salePrice: number
  minPrice: number
  taxRate: number
  marginPercent: number
  markupPercent: number
  suggestedPrice: number
  pricingMode: "margin" | "markup"
}

export function buildPriceHistoryEntry(
  variantId: string,
  snapshot: PriceHistorySnapshot,
  actorId: string | null,
): TablesInsert<"product_price_history"> {
  return {
    variant_id: variantId,
    purchase_cost: snapshot.purchaseCost,
    additional_cost: snapshot.additionalCost,
    sale_price: snapshot.salePrice,
    min_price: snapshot.minPrice,
    tax_rate: snapshot.taxRate,
    margin_percent: snapshot.marginPercent,
    markup_percent: snapshot.markupPercent,
    suggested_price: snapshot.suggestedPrice,
    pricing_mode: snapshot.pricingMode,
    source: "manual",
    changed_by: actorId,
    effective_at: new Date().toISOString(),
  }
}
