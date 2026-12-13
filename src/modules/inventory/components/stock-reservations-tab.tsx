import * as React from "react"

import { formatDateTime, formatQuantity } from "@/lib/format"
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
import { ReservationStatusBadge } from "@/modules/inventory/components/stock-badges"
import { useStockLocations } from "@/modules/inventory/hooks/use-stock-locations"
import { useStockReservations } from "@/modules/inventory/hooks/use-stock-reservations"
import { reservationStatusLabels } from "@/modules/inventory/lib/stock-labels"
import { LockIcon } from "lucide-react"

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

export function StockReservationsTab() {
  const reservations = useStockReservations()
  const { locations } = useStockLocations()

  const totalPages = Math.max(
    1,
    Math.ceil(reservations.total / reservations.pageSize),
  )

  const locationItems: Record<string, string> = { [ALL]: "Todos" }

  for (const location of locations) {
    locationItems[location.id] = location.name
  }

  const statusItems: Record<string, string> = {
    [ALL]: "Todos",
    ...reservationStatusLabels,
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2 lg:grid-cols-3">
        <Field>
          <FieldLabel>Busca</FieldLabel>
          <Input
            value={reservations.filters.search}
            onChange={(event) => reservations.setSearch(event.target.value)}
            placeholder="Nome, código ou SKU"
          />
        </Field>

        <Field>
          <FieldLabel>Local</FieldLabel>
          <Select
            items={locationItems}
            value={reservations.filters.locationId ?? ALL}
            onValueChange={(value) =>
              reservations.setLocationId(value && value !== ALL ? value : null)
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
            value={reservations.filters.status ?? ALL}
            onValueChange={(value) =>
              reservations.setStatus(value && value !== ALL ? value : null)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={ALL}>Todos</SelectItem>
                {Object.entries(reservationStatusLabels).map(
                  ([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ),
                )}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </div>

      {reservations.loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : reservations.error ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar reservas</AlertTitle>
          <AlertDescription>{reservations.error}</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={reservations.reload}>
              Tentar novamente
            </Button>
          </AlertAction>
        </Alert>
      ) : reservations.items.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <LockIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhuma reserva encontrada</EmptyTitle>
            <EmptyDescription>
              As reservas de estoque serão geradas pelas vendas (MOD-06).
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produto</TableHead>
                <TableHead>Local</TableHead>
                <TableHead className="text-right">Quantidade</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Origem</TableHead>
                <TableHead>Validade</TableHead>
                <TableHead>Criada em</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reservations.items.map((reservation) => (
                <TableRow key={reservation.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {reservation.productName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {reservation.sku}
                        {reservation.attributes !== "—"
                          ? ` · ${reservation.attributes}`
                          : ""}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>{reservation.locationName}</TableCell>
                  <TableCell className="text-right">
                    {formatQuantity(reservation.quantity)}
                  </TableCell>
                  <TableCell>
                    <ReservationStatusBadge status={reservation.status} />
                  </TableCell>
                  <TableCell>{reservation.origin}</TableCell>
                  <TableCell>
                    {reservation.expiresAt
                      ? formatDateTime(reservation.expiresAt)
                      : "—"}
                  </TableCell>
                  <TableCell>{formatDateTime(reservation.createdAt)}</TableCell>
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
                    if (reservations.page > 1) {
                      reservations.setPage(reservations.page - 1)
                    }
                  }}
                />
              </PaginationItem>

              {getVisiblePages(reservations.page, totalPages).map(
                (item, index) =>
                  item === "ellipsis" ? (
                    <PaginationItem key={`ellipsis-${index}`}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  ) : (
                    <PaginationItem key={item}>
                      <PaginationLink
                        isActive={item === reservations.page}
                        onClick={(event) => {
                          event.preventDefault()
                          reservations.setPage(item)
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
                    if (reservations.page < totalPages) {
                      reservations.setPage(reservations.page + 1)
                    }
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </>
      )}
    </div>
  )
}
