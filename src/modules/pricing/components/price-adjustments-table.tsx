import * as React from "react"

import { formatCurrency, formatDateTime } from "@/lib/format"
import { usePriceAdjustments } from "@/modules/pricing/hooks/use-price-adjustments"
import type {
  PriceAdjustmentItem,
  PriceAdjustmentListItem,
} from "@/modules/pricing/schemas/price-history"
import { Badge } from "@/components/ui/badge"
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
import { SlidersHorizontalIcon } from "lucide-react"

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
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Itens do reajuste</DialogTitle>
          <DialogDescription>{adjustment?.description}</DialogDescription>
        </DialogHeader>

        {loading ? (
          <Skeleton className="h-40 w-full" />
        ) : (
          <div>
            <Table containerClassName="max-h-96 overflow-y-auto">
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
      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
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
      <ol className="flex flex-col">
        {adjustments.map((adjustment) => (
          <li
            key={adjustment.id}
            role="button"
            tabIndex={0}
            onClick={() => setDetail(adjustment)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault()
                setDetail(adjustment)
              }
            }}
            className="relative flex cursor-pointer gap-4 border-l-2 border-primary/20 pb-6 pl-6 last:pb-0"
          >
            <span className="absolute top-1 -left-1 size-2 rounded-full bg-primary" />
            <div className="flex flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary">Reajuste</Badge>
                <span className="text-xs text-muted-foreground">
                  {formatDateTime(adjustment.createdAt)}
                </span>
              </div>
              <span className="text-sm font-medium">
                {adjustment.description}
              </span>
              <span className="text-sm text-muted-foreground">
                {SCOPE_LABELS[adjustment.scope] ?? adjustment.scope} ·{" "}
                {CALCULATION_LABELS[adjustment.calculationMode] ??
                  adjustment.calculationMode}{" "}
                · {formatValue(adjustment)} · {adjustment.itemsCount} itens
              </span>
            </div>
          </li>
        ))}
      </ol>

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
