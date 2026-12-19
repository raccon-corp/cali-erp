import { useNavigate } from "react-router-dom"

import { InventoryCountFiltersBar } from "@/modules/inventory-counts/components/inventory-count-filters"
import { InventoryCountTable } from "@/modules/inventory-counts/components/inventory-count-table"
import { useInventoryCounts } from "@/modules/inventory-counts/hooks/use-inventory-counts"
import { useStockLocations } from "@/modules/inventory/hooks/use-stock-locations"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { PageHeader } from "@/components/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { ClipboardListIcon, PlusIcon } from "lucide-react"

function getVisiblePages(current: number, total: number): Array<number | "ellipsis"> {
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

export function InventoryCountsPage() {
  const navigate = useNavigate()
  const counts = useInventoryCounts()
  const { locations } = useStockLocations()

  const totalPages = Math.max(1, Math.ceil(counts.total / counts.pageSize))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Inventário"
        description="Contagens de estoque e ajustes de inventário."
        actions={
          <Button onClick={() => navigate("/inventario/novo")}>
            <PlusIcon data-icon="inline-start" />
            Novo inventário
          </Button>
        }
      />

      <InventoryCountFiltersBar
        status={counts.status}
        locationId={counts.locationId}
        locations={locations}
        onStatusChange={counts.changeStatus}
        onLocationChange={counts.changeLocation}
      />

      {counts.loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : counts.error ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar inventários</AlertTitle>
          <AlertDescription>{counts.error}</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={counts.reload}>
              Tentar novamente
            </Button>
          </AlertAction>
        </Alert>
      ) : counts.items.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ClipboardListIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhum inventário encontrado</EmptyTitle>
            <EmptyDescription>
              Ajuste os filtros ou crie uma nova contagem de estoque.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <InventoryCountTable
            items={counts.items}
            onView={(id) => navigate(`/inventario/${id}`)}
          />

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  text="Anterior"
                  onClick={(event) => {
                    event.preventDefault()
                    if (counts.page > 1) {
                      counts.setPage(counts.page - 1)
                    }
                  }}
                />
              </PaginationItem>

              {getVisiblePages(counts.page, totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <PaginationLink
                      isActive={item === counts.page}
                      onClick={(event) => {
                        event.preventDefault()
                        counts.setPage(item)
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
                    if (counts.page < totalPages) {
                      counts.setPage(counts.page + 1)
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
