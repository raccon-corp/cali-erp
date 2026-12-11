import type {
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import type { VariantInput } from "@/modules/products/schemas/variant"

export function hasCostOrPrice(variant: VariantInput): boolean {
  return (
    variant.purchaseCost > 0 ||
    variant.additionalCost > 0 ||
    variant.salePrice > 0 ||
    variant.minPrice > 0
  )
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
    sale_price: variant.salePrice,
    min_price: variant.minPrice,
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
    sale_price: variant.salePrice,
    min_price: variant.minPrice,
    min_stock: variant.minStock,
    max_stock: variant.maxStock,
    weight_kg: variant.weightKg ?? null,
  }

  if (variant.isActive !== undefined) {
    patch.is_active = variant.isActive
  }

  return patch
}

export function buildPriceHistoryEntry(
  variantId: string,
  variant: VariantInput,
  actorId: string | null,
): TablesInsert<"product_price_history"> {
  return {
    variant_id: variantId,
    purchase_cost: variant.purchaseCost,
    additional_cost: variant.additionalCost,
    sale_price: variant.salePrice,
    min_price: variant.minPrice,
    tax_rate: 0,
    margin_percent: 0,
    markup_percent: 0,
    suggested_price: 0,
    source: "manual",
    changed_by: actorId,
    effective_at: new Date().toISOString(),
  }
}
