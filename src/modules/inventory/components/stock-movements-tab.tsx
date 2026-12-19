import * as React from "react"

import { formatCurrency, formatDateTime, formatQuantity } from "@/lib/format"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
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
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { MovementTypeBadge, OriginBadge } from "@/modules/inventory/components/stock-badges"
import { useStockLocations } from "@/modules/inventory/hooks/use-stock-locations"
import { useStockMovements } from "@/modules/inventory/hooks/use-stock-movements"
import { movementTypeLabels, originLabels } from "@/modules/inventory/lib/stock-labels"
import type { StockMovement } from "@/modules/inventory/schemas/stock-movement"
import { HistoryIcon, RotateCcwIcon } from "lucide-react"

const ALL = "__all__"

const REVERSIBLE_TYPES = new Set([
  "entry",
  "exit",
  "loss",
  "damage",
  "return",
  "adjustment",
])

function canReverse(movement: StockMovement): boolean {
  return (
    !movement.reversed &&
    movement.relatedMovementId === null &&
    movement.origin !== "transfer" &&
    REVERSIBLE_TYPES.has(movement.type)
  )
}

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

export function StockMovementsTab({
  variantId,
}: {
  variantId?: string | null
}) {
  const movements = useStockMovements()
  const { locations } = useStockLocations()

  const [reversing, setReversing] = React.useState<StockMovement | null>(null)
  const [reverseReason, setReverseReason] = React.useState("")
  const [reversingSubmit, setReversingSubmit] = React.useState(false)

  React.useEffect(() => {
    if (variantId != null) {
      movements.setVariantId(variantId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variantId])

  const totalPages = Math.max(1, Math.ceil(movements.total / movements.pageSize))

  const locationItems: Record<string, string> = { [ALL]: "Todos" }

  for (const location of locations) {
    locationItems[location.id] = location.name
  }

  const movementTypeItems: Record<string, string> = {
    [ALL]: "Todos",
    ...movementTypeLabels,
  }

  const originItems: Record<string, string> = {
    [ALL]: "Todas",
    ...originLabels,
  }

  const handleReverse = async () => {
    if (!reversing) {
      return
    }

    setReversingSubmit(true)
    const result = await movements.reverse(reversing.id, reverseReason.trim())
    setReversingSubmit(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: "Movimentação estornada.",
      type: "success",
    })
    setReversing(null)
    setReverseReason("")
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2 lg:grid-cols-6">
        <Field className="lg:col-span-2">
          <FieldLabel>Busca</FieldLabel>
          <Input
            value={movements.filters.search}
            onChange={(event) => movements.setSearch(event.target.value)}
            placeholder="Nome, código, SKU ou código de barras"
          />
        </Field>

        <Field>
          <FieldLabel>Local</FieldLabel>
          <Select
            items={locationItems}
            value={movements.filters.locationId ?? ALL}
            onValueChange={(value) =>
              movements.setLocationId(value && value !== ALL ? value : null)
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
          <FieldLabel>Tipo</FieldLabel>
          <Select
            items={movementTypeItems}
            value={movements.filters.type ?? ALL}
            onValueChange={(value) =>
              movements.setType(value && value !== ALL ? value : null)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={ALL}>Todos</SelectItem>
                {Object.entries(movementTypeLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>Origem</FieldLabel>
          <Select
            items={originItems}
            value={movements.filters.origin ?? ALL}
            onValueChange={(value) =>
              movements.setOrigin(value && value !== ALL ? value : null)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={ALL}>Todas</SelectItem>
                {Object.entries(originLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>De</FieldLabel>
          <Input
            type="date"
            value={movements.filters.dateFrom ?? ""}
            onChange={(event) =>
              movements.setDateFrom(event.target.value || null)
            }
          />
        </Field>

        <Field>
          <FieldLabel>Até</FieldLabel>
          <Input
            type="date"
            value={movements.filters.dateTo ?? ""}
            onChange={(event) => movements.setDateTo(event.target.value || null)}
          />
        </Field>
      </div>

      {movements.loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : movements.error ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar movimentações</AlertTitle>
          <AlertDescription>{movements.error}</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={movements.reload}>
              Tentar novamente
            </Button>
          </AlertAction>
        </Alert>
      ) : movements.items.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <HistoryIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhuma movimentação encontrada</EmptyTitle>
            <EmptyDescription>
              Ajuste os filtros ou registre uma nova movimentação.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className="hidden xl:block">
            <Table
              className="[&_th]:px-2 [&_td]:px-2"
              containerClassName="md:max-h-[calc(60vh_-_210px)]"
            >
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Produto</TableHead>
                  <TableHead>Local</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Origem</TableHead>
                  <TableHead className="text-right">Qtd</TableHead>
                  <TableHead className="text-right">Custo</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="text-right">Saldo</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movements.items.map((movement) => (
                  <TableRow key={movement.id}>
                    <TableCell>{formatDateTime(movement.movementDate)}</TableCell>
                    <TableCell className="max-w-64">
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium">
                          {movement.productName}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          {movement.sku}
                          {movement.attributes !== "—"
                            ? ` · ${movement.attributes}`
                            : ""}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-40">
                      <div className="min-w-0">
                        <span className="block truncate">
                          {movement.locationName}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <MovementTypeBadge
                        type={movement.type}
                        direction={movement.direction}
                        reversed={movement.reversed}
                        isReversal={movement.relatedMovementId !== null}
                      />
                    </TableCell>
                    <TableCell>
                      <OriginBadge origin={movement.origin} />
                    </TableCell>
                    <TableCell className="text-right">
                      {movement.direction === 1 ? "+" : "−"}
                      {formatQuantity(movement.quantity)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(movement.unitCost)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(movement.totalCost)}
                    </TableCell>
                    <TableCell className="text-right">
                      {movement.balanceQuantity != null
                        ? formatQuantity(movement.balanceQuantity)
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        {canReverse(movement) && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Estornar"
                            onClick={() => {
                              setReversing(movement)
                              setReverseReason("")
                            }}
                          >
                            <RotateCcwIcon />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <ul className="flex flex-col gap-2 xl:hidden">
            {movements.items.map((movement) => (
              <li
                key={movement.id}
                className="flex flex-col gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="truncate font-medium">
                      {movement.productName}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {movement.sku}
                      {movement.attributes !== "—"
                        ? ` · ${movement.attributes}`
                        : ""}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {formatDateTime(movement.movementDate)}
                    </span>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <MovementTypeBadge
                      type={movement.type}
                      direction={movement.direction}
                      reversed={movement.reversed}
                      isReversal={movement.relatedMovementId !== null}
                    />
                    <OriginBadge origin={movement.origin} />
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <span className="text-xs text-muted-foreground">Local</span>
                  <span className="min-w-0 truncate font-medium">
                    {movement.locationName}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-border/60 pt-3 text-sm">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">
                      Quantidade
                    </span>
                    <span className="truncate font-medium">
                      {movement.direction === 1 ? "+" : "−"}
                      {formatQuantity(movement.quantity)}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">
                      Custo unitário
                    </span>
                    <span className="truncate font-medium">
                      {formatCurrency(movement.unitCost)}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">Valor</span>
                    <span className="truncate font-medium">
                      {formatCurrency(movement.totalCost)}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">Saldo</span>
                    <span className="truncate font-medium">
                      {movement.balanceQuantity != null
                        ? formatQuantity(movement.balanceQuantity)
                        : "—"}
                    </span>
                  </div>
                </div>

                {canReverse(movement) && (
                  <div className="flex border-t border-border/60 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        setReversing(movement)
                        setReverseReason("")
                      }}
                    >
                      <RotateCcwIcon data-icon="inline-start" />
                      Estornar
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  text="Anterior"
                  onClick={(event) => {
                    event.preventDefault()
                    if (movements.page > 1) {
                      movements.setPage(movements.page - 1)
                    }
                  }}
                />
              </PaginationItem>

              {getVisiblePages(movements.page, totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <PaginationLink
                      isActive={item === movements.page}
                      onClick={(event) => {
                        event.preventDefault()
                        movements.setPage(item)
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
                    if (movements.page < totalPages) {
                      movements.setPage(movements.page + 1)
                    }
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </>
      )}

      <AlertDialog
        open={reversing !== null}
        onOpenChange={(open) => {
          if (!open) {
            setReversing(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Estornar movimentação</AlertDialogTitle>
            <AlertDialogDescription>
              O estorno gera um movimento inverso sem apagar o original.
              Informe o motivo.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Textarea
            value={reverseReason}
            onChange={(event) => setReverseReason(event.target.value)}
            placeholder="Motivo do estorno"
          />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={reversingSubmit || !reverseReason.trim()}
              onClick={() => void handleReverse()}
            >
              {reversingSubmit ? "Aguarde…" : "Confirmar estorno"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
