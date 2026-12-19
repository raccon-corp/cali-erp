import { useNavigate } from "react-router-dom"

import { CustomerFiltersBar } from "@/modules/customers/components/customer-filters"
import { CustomerSegmentsManager } from "@/modules/customers/components/customer-segments-manager"
import { CustomerTable } from "@/modules/customers/components/customer-table"
import { useCustomers } from "@/modules/customers/hooks/use-customers"
import { PageHeader } from "@/components/page-header"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UsersIcon } from "lucide-react"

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

export function CustomersPage() {
  const navigate = useNavigate()
  const {
    filters,
    items,
    total,
    page,
    pageSize,
    loading,
    error,
    reload,
    setSearch,
    setType,
    setStatus,
    setPage,
  } = useCustomers()

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Clientes"
        description="Cadastro, segmentação e histórico de compras."
        actions={
          <Button onClick={() => navigate("/clientes/novo")}>Novo cliente</Button>
        }
      />

      <Tabs defaultValue="clientes">
        <TabsList>
          <TabsTrigger value="clientes">Clientes</TabsTrigger>
          <TabsTrigger value="segmentos">Segmentos</TabsTrigger>
        </TabsList>

        <TabsContent value="clientes">
          <div className="flex flex-col gap-6">
            <CustomerFiltersBar
              filters={filters}
              onSearchChange={setSearch}
              onTypeChange={setType}
              onStatusChange={setStatus}
            />

            {loading ? (
              <div className="flex flex-col gap-2">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : error ? (
              <Alert variant="destructive">
                <AlertTitle>Erro ao carregar clientes</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
                <AlertAction>
                  <Button size="sm" variant="outline" onClick={reload}>
                    Tentar novamente
                  </Button>
                </AlertAction>
              </Alert>
            ) : items.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <UsersIcon />
                  </EmptyMedia>
                  <EmptyTitle>Nenhum cliente encontrado</EmptyTitle>
                  <EmptyDescription>
                    Ajuste os filtros ou cadastre um novo cliente.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <>
                <CustomerTable
                  items={items}
                  onView={(id) => navigate(`/clientes/${id}`)}
                  onEdit={(id) => navigate(`/clientes/${id}/editar`)}
                  onChanged={reload}
                />

                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        text="Anterior"
                        onClick={(event) => {
                          event.preventDefault()
                          if (page > 1) {
                            setPage(page - 1)
                          }
                        }}
                      />
                    </PaginationItem>

                    {getVisiblePages(page, totalPages).map((item, index) =>
                      item === "ellipsis" ? (
                        <PaginationItem key={`ellipsis-${index}`}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      ) : (
                        <PaginationItem key={item}>
                          <PaginationLink
                            isActive={item === page}
                            onClick={(event) => {
                              event.preventDefault()
                              setPage(item)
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
                          if (page < totalPages) {
                            setPage(page + 1)
                          }
                        }}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </>
            )}
          </div>
        </TabsContent>

        <TabsContent value="segmentos">
          <CustomerSegmentsManager />
        </TabsContent>
      </Tabs>
    </div>
  )
}
