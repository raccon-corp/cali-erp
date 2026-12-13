import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Skeleton } from "@/components/ui/skeleton"
import { StockFiltersBar } from "@/modules/inventory/components/stock-filters"
import { StockPositionTable } from "@/modules/inventory/components/stock-position-table"
import type { StockPositionsState } from "@/modules/inventory/hooks/use-stock-positions"
import type { Category } from "@/modules/products/schemas/category"
import type { StockLocation } from "@/modules/inventory/schemas/stock-location"
import type { StockPosition } from "@/modules/inventory/schemas/stock-position"
import { BoxesIcon } from "lucide-react"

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

type StockPositionsTabProps = {
  positions: StockPositionsState
  locations: StockLocation[]
  categories: Category[]
  onMove: (position: StockPosition) => void
  onHistory: (position: StockPosition) => void
  onTransfer: (position: StockPosition) => void
}

export function StockPositionsTab({
  positions,
  locations,
  categories,
  onMove,
  onHistory,
  onTransfer,
}: StockPositionsTabProps) {
  const totalPages = Math.max(1, Math.ceil(positions.total / positions.pageSize))

  return (
    <div className="flex flex-col gap-4">
      <StockFiltersBar
        filters={positions.filters}
        locations={locations}
        categories={categories}
        onSearchChange={positions.setSearch}
        onLocationChange={positions.setLocationId}
        onCategoryChange={positions.setCategoryId}
        onStatusChange={positions.setStatus}
        onActiveOnlyChange={positions.setActiveOnly}
      />

      {positions.loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : positions.error ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar estoque</AlertTitle>
          <AlertDescription>{positions.error}</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={positions.reload}>
              Tentar novamente
            </Button>
          </AlertAction>
        </Alert>
      ) : positions.items.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BoxesIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhum saldo encontrado</EmptyTitle>
            <EmptyDescription>
              Ajuste os filtros ou registre uma entrada de estoque.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <StockPositionTable
            items={positions.items}
            onMove={onMove}
            onHistory={onHistory}
            onTransfer={onTransfer}
          />

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  text="Anterior"
                  onClick={(event) => {
                    event.preventDefault()
                    if (positions.page > 1) {
                      positions.setPage(positions.page - 1)
                    }
                  }}
                />
              </PaginationItem>

              {getVisiblePages(positions.page, totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <PaginationLink
                      isActive={item === positions.page}
                      onClick={(event) => {
                        event.preventDefault()
                        positions.setPage(item)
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
                    if (positions.page < totalPages) {
                      positions.setPage(positions.page + 1)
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
