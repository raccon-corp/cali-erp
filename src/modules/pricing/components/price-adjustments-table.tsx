import * as React from "react"

import { formatCurrency, formatDateTime } from "@/lib/format"
import { usePriceAdjustments } from "@/modules/pricing/hooks/use-price-adjustments"
import type {
  PriceAdjustmentItem,
  PriceAdjustmentListItem,
} from "@/modules/pricing/schemas/price-history"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { EyeIcon, SlidersHorizontalIcon } from "lucide-react"

const SCOPE_LABELS: Record<string, string> = {
  selected: "Selecionadas",
  category: "Categoria",
  all: "Todas",
}

const CALCULATION_LABELS: Record<string, string> = {
  current_price: "Preço atual",
  recalculate: "Recalcular",
}

function formatValue(item: PriceAdjustmentListItem): string {
  const signal = item.value < 0 ? "-" : "+"
  const absolute = Math.abs(item.value)

  if (item.discountType === "percentage") {
    return `${signal}${absolute}%`
  }

  return `${signal}${formatCurrency(absolute)}`
}

function AdjustmentItemsDialog({
  adjustment,
  open,
  onOpenChange,
  loadItems,
}: {
  adjustment: PriceAdjustmentListItem | null
  open: boolean
  onOpenChange: (open: boolean) => void
  loadItems: (id: string) => Promise<PriceAdjustmentItem[]>
}) {
  const [items, setItems] = React.useState<PriceAdjustmentItem[]>([])
  const [loading, setLoading] = React.useState(false)

  React.useEffect(() => {
    if (!open || !adjustment) {
      return
    }

    let active = true
    setLoading(true)

    void loadItems(adjustment.id).then((result) => {
      if (active) {
        setItems(result)
        setLoading(false)
      }
    })

    return () => {
      active = false
    }
  }, [open, adjustment, loadItems])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Itens do reajuste</DialogTitle>
          <DialogDescription>{adjustment?.description}</DialogDescription>
        </DialogHeader>

        {loading ? (
          <Skeleton className="h-40 w-full" />
        ) : (
          <div className="max-h-96 overflow-y-auto ring-1 ring-foreground/10">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Venda antiga</TableHead>
                  <TableHead>Venda nova</TableHead>
                  <TableHead>Mín. antigo</TableHead>
                  <TableHead>Mín. novo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium">
                          {item.productName}
                        </span>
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
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function PriceAdjustmentsTable() {
  const { adjustments, loading, loadItems } = usePriceAdjustments()
  const [detail, setDetail] = React.useState<PriceAdjustmentListItem | null>(
    null,
  )

  if (loading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    )
  }

  if (adjustments.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <SlidersHorizontalIcon />
          </EmptyMedia>
          <EmptyTitle>Nenhum reajuste</EmptyTitle>
          <EmptyDescription>
            Os reajustes em lote aplicados aparecerão aqui.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data</TableHead>
            <TableHead>Descrição</TableHead>
            <TableHead>Escopo</TableHead>
            <TableHead>Modo</TableHead>
            <TableHead>Valor</TableHead>
            <TableHead>Itens</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {adjustments.map((adjustment) => (
            <TableRow key={adjustment.id}>
              <TableCell className="text-muted-foreground">
                {formatDateTime(adjustment.createdAt)}
              </TableCell>
              <TableCell className="font-medium">
                {adjustment.description}
              </TableCell>
              <TableCell>
                <Badge variant="secondary">
                  {SCOPE_LABELS[adjustment.scope] ?? adjustment.scope}
                </Badge>
              </TableCell>
              <TableCell>
                {CALCULATION_LABELS[adjustment.calculationMode] ??
                  adjustment.calculationMode}
              </TableCell>
              <TableCell>{formatValue(adjustment)}</TableCell>
              <TableCell>{adjustment.itemsCount}</TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Ver itens"
                    onClick={() => setDetail(adjustment)}
                  >
                    <EyeIcon />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <AdjustmentItemsDialog
        adjustment={detail}
        open={Boolean(detail)}
        onOpenChange={(open) => {
          if (!open) {
            setDetail(null)
          }
        }}
        loadItems={loadItems}
      />
    </>
  )
}
