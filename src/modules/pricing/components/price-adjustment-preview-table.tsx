import { formatCurrency } from "@/lib/format"
import type { PriceAdjustmentPreviewItem } from "@/modules/pricing/schemas/price-adjustment"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type PriceAdjustmentPreviewTableProps = {
  items: PriceAdjustmentPreviewItem[]
}

export function PriceAdjustmentPreviewTable({
  items,
}: PriceAdjustmentPreviewTableProps) {
  return (
    <div className="max-h-[32rem] overflow-y-auto ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Produto</TableHead>
            <TableHead>SKU</TableHead>
            <TableHead>Venda antiga</TableHead>
            <TableHead>Venda nova</TableHead>
            <TableHead>Mín. antigo</TableHead>
            <TableHead>Mín. novo</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.variantId}>
              <TableCell>
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">{item.productName}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {item.attributes}
                  </span>
                </div>
              </TableCell>
              <TableCell className="font-medium">{item.sku}</TableCell>
              <TableCell>{formatCurrency(item.oldSalePrice)}</TableCell>
              <TableCell className="font-medium text-primary">
                {formatCurrency(item.newSalePrice)}
              </TableCell>
              <TableCell>{formatCurrency(item.oldMinPrice)}</TableCell>
              <TableCell>{formatCurrency(item.newMinPrice)}</TableCell>
              <TableCell>
                {item.invalid ? (
                  <div className="flex flex-col gap-1">
                    <Badge variant="destructive">Inválido</Badge>
                    {item.message && (
                      <span className="text-xs text-destructive">
                        {item.message}
                      </span>
                    )}
                  </div>
                ) : (
                  <Badge variant="success">OK</Badge>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
