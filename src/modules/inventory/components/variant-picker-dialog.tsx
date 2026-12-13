import * as React from "react"

import { formatQuantity } from "@/lib/format"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { useVariantSearch } from "@/modules/inventory/hooks/use-variant-search"
import type { StockVariantSearchResult } from "@/modules/inventory/schemas/stock-variant"
import { PackageSearchIcon } from "lucide-react"

type VariantPickerDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  locationId: string | null
  onSelect: (variant: StockVariantSearchResult) => void
}

export function VariantPickerDialog({
  open,
  onOpenChange,
  locationId,
  onSelect,
}: VariantPickerDialogProps) {
  const [search, setSearch] = React.useState("")
  const { results, loading, error } = useVariantSearch(search, locationId)

  React.useEffect(() => {
    if (open) {
      setSearch("")
    }
  }, [open])

  const handleSelect = (variant: StockVariantSearchResult) => {
    onSelect(variant)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Selecionar produto</DialogTitle>
          <DialogDescription>
            Busque por nome, código, SKU ou código de barras.
          </DialogDescription>
        </DialogHeader>

        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar produto…"
          autoFocus
        />

        <div className="flex max-h-80 flex-col gap-1 overflow-y-auto">
          {error ? (
            <Alert variant="destructive">
              <AlertTitle>Erro ao buscar produtos</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : loading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))
          ) : results.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <PackageSearchIcon />
                </EmptyMedia>
                <EmptyTitle>Nenhum produto encontrado</EmptyTitle>
                <EmptyDescription>
                  Ajuste a busca para localizar a variação desejada.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            results.map((variant) => {
              const available = variant.quantity - variant.reservedQuantity

              return (
                <button
                  key={variant.variantId}
                  type="button"
                  onClick={() => handleSelect(variant)}
                  className="flex items-center justify-between gap-3 rounded-none px-3 py-2 text-left text-sm outline-none hover:bg-muted focus-visible:bg-muted"
                >
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">
                      {variant.productName}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {variant.productCode} · {variant.sku}
                      {variant.attributes !== "—" ? ` · ${variant.attributes}` : ""}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    Disponível: {formatQuantity(available)}
                  </span>
                </button>
              )
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
