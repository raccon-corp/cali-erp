import { useNavigate } from "react-router-dom"

import { formatCurrency, formatQuantity } from "@/lib/format"
import { StatCard } from "@/modules/products/components/stat-card"
import type { ProductDetail } from "@/modules/products/schemas/product"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  BoxesIcon,
  PackageIcon,
  TagIcon,
  TriangleAlertIcon,
} from "lucide-react"

function variantAttributes(
  color: string | null,
  size: string | null,
  model: string | null,
): string {
  return [color, size, model].filter(Boolean).join(" · ") || "—"
}

export function ProductOverviewTab({ product }: { product: ProductDetail }) {
  const navigate = useNavigate()
  const variants = product.variants

  const totalStock = variants.reduce(
    (sum, variant) => sum + variant.stockQuantity,
    0,
  )

  const salePrices = variants
    .filter((variant) => variant.isActive)
    .map((variant) => variant.salePrice)
    .filter((price) => price > 0)

  const minPrice = salePrices.length > 0 ? Math.min(...salePrices) : null
  const maxPrice = salePrices.length > 0 ? Math.max(...salePrices) : null

  const belowMinimumCount = variants.filter(
    (variant) => variant.minStock > 0 && variant.stockQuantity < variant.minStock,
  ).length

  const priceLabel =
    minPrice == null || maxPrice == null
      ? "—"
      : minPrice === maxPrice
        ? formatCurrency(minPrice)
        : `${formatCurrency(minPrice)} – ${formatCurrency(maxPrice)}`

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard
          label="Variações"
          value={formatQuantity(variants.length)}
          tone="primary"
          icon={BoxesIcon}
        />
        <StatCard
          label="Estoque total"
          value={formatQuantity(totalStock)}
          tone="info"
          icon={PackageIcon}
        />
        <StatCard
          label="Faixa de preço"
          value={priceLabel}
          tone="success"
          icon={TagIcon}
        />
        <StatCard
          label="Abaixo do mínimo"
          value={formatQuantity(belowMinimumCount)}
          tone="warning"
          icon={TriangleAlertIcon}
        />
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>SKU</TableHead>
            <TableHead>Atributos</TableHead>
            <TableHead>Código de barras</TableHead>
            <TableHead>Preço</TableHead>
            <TableHead>Custo</TableHead>
            <TableHead>Estoque</TableHead>
            <TableHead>Mín./Máx.</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {variants.map((variant) => (
            <TableRow key={variant.id}>
              <TableCell className="font-medium">{variant.sku}</TableCell>
              <TableCell>
                {variantAttributes(variant.color, variant.size, variant.model)}
              </TableCell>
              <TableCell>{variant.barcode ?? "—"}</TableCell>
              <TableCell className="font-medium text-primary">
                {formatCurrency(variant.salePrice)}
              </TableCell>
              <TableCell>{formatCurrency(variant.purchaseCost)}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span>{formatQuantity(variant.stockQuantity)}</span>
                  {variant.minStock > 0 &&
                    variant.stockQuantity < variant.minStock && (
                      <Badge variant="warning">Abaixo do mínimo</Badge>
                    )}
                </div>
              </TableCell>
              <TableCell>
                {formatQuantity(variant.minStock)} /{" "}
                {formatQuantity(variant.maxStock)}
              </TableCell>
              <TableCell>
                {variant.isActive ? (
                  <Badge variant="success">Ativo</Badge>
                ) : (
                  <Badge variant="secondary">Inativo</Badge>
                )}
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Precificar"
                    onClick={() =>
                      navigate(`/precos/${variant.id}`)
                    }
                  >
                    <TagIcon />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
