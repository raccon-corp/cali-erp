import { useNavigate } from "react-router-dom"

import { SupplierFiltersBar } from "@/modules/purchases/components/supplier-filters"
import { SupplierTable } from "@/modules/purchases/components/supplier-table"
import { useSuppliers } from "@/modules/purchases/hooks/use-suppliers"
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
import { PlusIcon, UsersIcon } from "lucide-react"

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

export function SuppliersPage() {
  const navigate = useNavigate()
  const suppliers = useSuppliers()

  const totalPages = Math.max(1, Math.ceil(suppliers.total / suppliers.pageSize))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Fornecedores"
        description="Cadastro e manutenção de fornecedores."
        actions={
          <Button onClick={() => navigate("/compras/fornecedores/novo")}>
            <PlusIcon data-icon="inline-start" />
            Novo fornecedor
          </Button>
        }
      />

      <SupplierFiltersBar
        search={suppliers.search}
        status={suppliers.status}
        onSearchChange={suppliers.setSearch}
        onStatusChange={suppliers.setStatus}
      />

      {suppliers.loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : suppliers.error ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar fornecedores</AlertTitle>
          <AlertDescription>{suppliers.error}</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={suppliers.reload}>
              Tentar novamente
            </Button>
          </AlertAction>
        </Alert>
      ) : suppliers.items.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <UsersIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhum fornecedor encontrado</EmptyTitle>
            <EmptyDescription>
              Ajuste os filtros ou cadastre um novo fornecedor.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <SupplierTable
            items={suppliers.items}
            onEdit={(id) => navigate(`/compras/fornecedores/${id}/editar`)}
            onChanged={suppliers.reload}
          />

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  text="Anterior"
                  onClick={(event) => {
                    event.preventDefault()
                    if (suppliers.page > 1) {
                      suppliers.setPage(suppliers.page - 1)
                    }
                  }}
                />
              </PaginationItem>

              {getVisiblePages(suppliers.page, totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <PaginationLink
                      isActive={item === suppliers.page}
                      onClick={(event) => {
                        event.preventDefault()
                        suppliers.setPage(item)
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
                    if (suppliers.page < totalPages) {
                      suppliers.setPage(suppliers.page + 1)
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
