import * as React from "react"

import { formatCurrency, formatDateTime, formatQuantity } from "@/lib/format"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { TransferStatusBadge } from "@/modules/inventory/components/stock-badges"
import { useStockLocations } from "@/modules/inventory/hooks/use-stock-locations"
import { useStockTransfers } from "@/modules/inventory/hooks/use-stock-transfers"
import { transferStatusLabels } from "@/modules/inventory/lib/stock-labels"
import type { StockTransfer, StockTransferDetail } from "@/modules/inventory/schemas/stock-transfer"
import { GetStockTransferDetailUseCase } from "@/modules/inventory/use-cases/get-stock-transfer-detail"
import { ArrowRightLeftIcon } from "lucide-react"

const ALL = "__all__"

function getVisiblePages(
  current: number,
  total: number,
): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages: Array<number | "ellipsis"> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) {
    pages.push("ellipsis")
  }

  for (let page = start; page <= end; page++) {
    pages.push(page)
  }

  if (end < total - 1) {
    pages.push("ellipsis")
  }

  pages.push(total)

  return pages
}

export function StockTransfersTab() {
  const transfers = useStockTransfers()
  const { locations } = useStockLocations()

  const [detail, setDetail] = React.useState<StockTransferDetail | null>(null)
  const [detailOpen, setDetailOpen] = React.useState(false)
  const [detailLoading, setDetailLoading] = React.useState(false)

  const detailUseCase = React.useMemo(
    () => new GetStockTransferDetailUseCase(),
    [],
  )

  const openDetail = async (transfer: StockTransfer) => {
    setDetailLoading(true)
    setDetail(null)
    setDetailOpen(true)

    const result = await detailUseCase.execute(transfer.id)
    setDetailLoading(false)

    if (!result.error) {
      setDetail(result.data)
    }
  }

  const totalPages = Math.max(1, Math.ceil(transfers.total / transfers.pageSize))

  const locationItems: Record<string, string> = { [ALL]: "Todos" }

  for (const location of locations) {
    locationItems[location.id] = location.name
  }

  const statusItems: Record<string, string> = {
    [ALL]: "Todos",
    ...transferStatusLabels,
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2">
        <Field>
          <FieldLabel>Local</FieldLabel>
          <Select
            items={locationItems}
            value={transfers.filters.locationId ?? ALL}
            onValueChange={(value) =>
              transfers.setLocationId(value && value !== ALL ? value : null)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={ALL}>Todos</SelectItem>
                {locations.map((location) => (
                  <SelectItem key={location.id} value={location.id}>
                    {location.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>Status</FieldLabel>
          <Select
            items={statusItems}
            value={transfers.filters.status ?? ALL}
            onValueChange={(value) =>
              transfers.setStatus(value && value !== ALL ? value : null)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={ALL}>Todos</SelectItem>
                {Object.entries(transferStatusLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </div>

      {transfers.loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : transfers.error ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar transferências</AlertTitle>
          <AlertDescription>{transfers.error}</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={transfers.reload}>
              Tentar novamente
            </Button>
          </AlertAction>
        </Alert>
      ) : transfers.items.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ArrowRightLeftIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhuma transferência registrada</EmptyTitle>
            <EmptyDescription>
              Use o botão “Transferir” para mover produtos entre locais.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Origem</TableHead>
                <TableHead>Destino</TableHead>
                <TableHead className="text-right">Itens</TableHead>
                <TableHead className="text-right">Quantidade</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transfers.items.map((transfer) => (
                <TableRow key={transfer.id}>
                  <TableCell className="font-medium">{transfer.code}</TableCell>
                  <TableCell>{formatDateTime(transfer.createdAt)}</TableCell>
                  <TableCell>{transfer.fromLocationName}</TableCell>
                  <TableCell>{transfer.toLocationName}</TableCell>
                  <TableCell className="text-right">
                    {transfer.itemsCount}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatQuantity(transfer.totalQuantity)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(transfer.totalCost)}
                  </TableCell>
                  <TableCell>
                    <TransferStatusBadge status={transfer.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => void openDetail(transfer)}
                      >
                        Detalhes
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  text="Anterior"
                  onClick={(event) => {
                    event.preventDefault()
                    if (transfers.page > 1) {
                      transfers.setPage(transfers.page - 1)
                    }
                  }}
                />
              </PaginationItem>

              {getVisiblePages(transfers.page, totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <PaginationLink
                      isActive={item === transfers.page}
                      onClick={(event) => {
                        event.preventDefault()
                        transfers.setPage(item)
                      }}
                    >
                      {item}
                    </PaginationLink>
                  </PaginationItem>
                ),
              )}

              <PaginationItem>
                <PaginationNext
                  text="Próxima"
                  onClick={(event) => {
                    event.preventDefault()
                    if (transfers.page < totalPages) {
                      transfers.setPage(transfers.page + 1)
                    }
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </>
      )}

      <Sheet open={detailOpen} onOpenChange={setDetailOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{detail?.code ?? "Detalhes"}</SheetTitle>
            <SheetDescription>
              Itens transferidos entre{" "}
              {detail?.fromLocationName ?? "—"} e {detail?.toLocationName ?? "—"}.
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-col gap-3 px-8">
            {detailLoading ? (
              <div className="flex flex-col gap-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : detail?.items.length ? (
              detail.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-none bg-secondary/40 p-3 text-sm"
                >
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">
                      {item.productName}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {item.sku}
                      {item.attributes !== "—" ? ` · ${item.attributes}` : ""}
                    </span>
                  </div>
                  <div className="flex shrink-0 flex-col items-end">
                    <span>{formatQuantity(item.quantity)}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatCurrency(item.unitCost)} un.
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                Nenhum item encontrado.
              </p>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
