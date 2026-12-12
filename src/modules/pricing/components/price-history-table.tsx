import { formatCurrency, formatDateTime, formatPercent } from "@/lib/format"
import { usePriceHistory } from "@/modules/pricing/hooks/use-price-history"
import { Badge } from "@/components/ui/badge"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { HistoryIcon } from "lucide-react"

const SOURCE_LABELS: Record<string, string> = {
  manual: "Manual",
  adjustment: "Reajuste",
  purchase: "Compra",
  import: "Importação",
}

export function PriceHistoryTable({ variantId }: { variantId: string }) {
  const { entries, loading } = usePriceHistory(variantId)

  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <HistoryIcon />
          </EmptyMedia>
          <EmptyTitle>Sem histórico</EmptyTitle>
          <EmptyDescription>
            Nenhuma alteração de preço registrada para esta variação.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Data</TableHead>
          <TableHead>Origem</TableHead>
          <TableHead>Custo</TableHead>
          <TableHead>Imposto</TableHead>
          <TableHead>Margem</TableHead>
          <TableHead>Markup</TableHead>
          <TableHead>Sugerido</TableHead>
          <TableHead>Venda</TableHead>
          <TableHead>Mínimo</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {entries.map((entry) => (
          <TableRow key={entry.id}>
            <TableCell className="text-muted-foreground">
              {formatDateTime(entry.effectiveAt)}
            </TableCell>
            <TableCell>
              <Badge variant="secondary">
                {SOURCE_LABELS[entry.source] ?? entry.source}
              </Badge>
            </TableCell>
            <TableCell>
              {formatCurrency(entry.purchaseCost + entry.additionalCost)}
            </TableCell>
            <TableCell>{formatPercent(entry.taxRate)}</TableCell>
            <TableCell>{formatPercent(entry.marginPercent)}</TableCell>
            <TableCell>{formatPercent(entry.markupPercent)}</TableCell>
            <TableCell>{formatCurrency(entry.suggestedPrice)}</TableCell>
            <TableCell className="font-medium">
              {formatCurrency(entry.salePrice)}
            </TableCell>
            <TableCell>{formatCurrency(entry.minPrice)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
