import { formatCurrency } from "@/lib/format"
import { PricingStatusBadge } from "@/modules/pricing/components/pricing-status-badge"
import type { VariantPricing } from "@/modules/pricing/schemas/variant-pricing"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { TagIcon } from "lucide-react"

type PricingTableProps = {
  items: VariantPricing[]
  selectedIds: string[]
  onToggleSelect: (variantId: string) => void
  onToggleSelectAll: (variantIds: string[]) => void
  onEdit: (variantId: string) => void
}

export function PricingTable({
  items,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onEdit,
}: PricingTableProps) {
  const allSelected = items.length > 0 && items.every((item) => selectedIds.includes(item.variantId))
  const someSelected = items.some((item) => selectedIds.includes(item.variantId))

  const toggleAll = () => {
    if (allSelected) {
      onToggleSelectAll([])
    } else {
      onToggleSelectAll(items.map((item) => item.variantId))
    }
  }

  return (
    <Table className="[&_th]:px-2 [&_td]:px-2">
      <TableHeader>
        <TableRow>
          <TableHead className="w-10">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={allSelected}
              ref={(node) => {
                if (node) {
                  node.indeterminate = someSelected && !allSelected
                }
              }}
              onChange={toggleAll}
              aria-label="Selecionar todas"
            />
          </TableHead>
          <TableHead className="w-40">Produto</TableHead>
          <TableHead className="w-36">SKU</TableHead>
          <TableHead>Categoria</TableHead>
          <TableHead>Custo</TableHead>
          <TableHead>Imposto</TableHead>
          <TableHead>Margem / Markup</TableHead>
          <TableHead>Sugerido</TableHead>
          <TableHead>Venda</TableHead>
          <TableHead>Mínimo</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.variantId}>
            <TableCell>
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={selectedIds.includes(item.variantId)}
                onChange={() => onToggleSelect(item.variantId)}
                aria-label={`Selecionar ${item.sku}`}
              />
            </TableCell>
            <TableCell className="max-w-40">
              <div className="flex min-w-0 flex-col">
                <span className="truncate font-medium">{item.productName}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {item.productCode}
                </span>
              </div>
            </TableCell>
            <TableCell className="max-w-36">
              <div className="flex min-w-0 flex-col">
                <span className="truncate font-medium">{item.sku}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {item.attributes}
                </span>
              </div>
            </TableCell>
            <TableCell>{item.categoryName ?? "—"}</TableCell>
            <TableCell>
              {formatCurrency(item.purchaseCost + item.additionalCost)}
            </TableCell>
            <TableCell>
              {item.taxId
                ? `${item.taxName ?? "Imposto"} (${item.taxRate}%)`
                : "—"}
            </TableCell>
            <TableCell>
              <div className="flex flex-col text-xs">
                <span>
                  Margem:{" "}
                  <span className="font-medium">
                    {item.desiredMarginPercent}%
                  </span>
                </span>
                <span>
                  Markup:{" "}
                  <span className="font-medium">{item.markupPercent}%</span>
                </span>
              </div>
            </TableCell>
            <TableCell className="font-medium">
              {formatCurrency(item.suggestedPrice)}
            </TableCell>
            <TableCell className="font-medium text-primary">
              {item.salePrice > 0 ? formatCurrency(item.salePrice) : "—"}
            </TableCell>
            <TableCell>{formatCurrency(item.minPrice)}</TableCell>
            <TableCell>
              <PricingStatusBadge status={item.status} />
            </TableCell>
            <TableCell>
              <div className="flex items-center justify-end gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Precificar"
                  onClick={() => onEdit(item.variantId)}
                >
                  <TagIcon />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
