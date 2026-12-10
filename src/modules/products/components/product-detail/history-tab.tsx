import { formatDateTime } from "@/lib/format"
import { useProductHistory } from "@/modules/products/hooks/use-product-history"
import type { ProductHistoryEntry } from "@/schemas/products/product-history"
import { Badge } from "@/view/components/ui/badge"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/view/components/ui/empty"
import { Skeleton } from "@/view/components/ui/skeleton"
import { HistoryIcon } from "lucide-react"

type HistoryVariant = "primary" | "info" | "warning" | "success"

const TYPE_CONFIG: Record<ProductHistoryEntry["type"], { label: string; variant: HistoryVariant }> = {
  created: { label: "Criado", variant: "primary" },
  updated: { label: "Atualizado", variant: "info" },
  price_change: { label: "Preço", variant: "warning" },
  stock_movement: { label: "Estoque", variant: "success" },
}

export function ProductHistoryTab({ productId }: { productId: string }) {
  const { entries, loading } = useProductHistory(productId)

  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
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
            Nenhuma movimentação de preço ou estoque registrada.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <ol className="flex flex-col">
      {entries.map((entry) => {
        const config = TYPE_CONFIG[entry.type]

        return (
          <li
            key={entry.id}
            className="relative flex gap-4 border-l-2 border-primary/20 pb-6 pl-6 last:pb-0"
          >
            <span className="absolute top-1 -left-1 size-2 rounded-full bg-primary" />
            <div className="flex flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={config.variant}>{config.label}</Badge>
                <span className="text-xs text-muted-foreground">
                  {formatDateTime(entry.createdAt)}
                </span>
              </div>
              <span className="text-sm font-medium">{entry.title}</span>
              {entry.description && (
                <span className="text-sm text-muted-foreground">
                  {entry.description}
                </span>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
