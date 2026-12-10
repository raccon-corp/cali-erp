import { useNavigate } from "react-router-dom"

import { ProductFiltersBar } from "@/modules/products/components/product-filters"
import { ProductTable } from "@/modules/products/components/product-table"
import { useCategories } from "@/modules/products/hooks/use-categories"
import { useProducts } from "@/modules/products/hooks/use-products"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/view/components/ui/alert"
import { Button } from "@/view/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/view/components/ui/empty"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/view/components/ui/pagination"
import { PageHeader } from "@/view/components/page-header"
import { Skeleton } from "@/view/components/ui/skeleton"
import { PackageIcon } from "lucide-react"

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

export function ProductsPage() {
  const navigate = useNavigate()
  const { categories } = useCategories()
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
    setCategoryId,
    setStatus,
    setBelowMinimum,
    setPage,
  } = useProducts()

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Produtos"
        description="Gerencie o catálogo, variações, fornecedores e fotos."
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => navigate("/produtos/categorias")}
            >
              Categorias
            </Button>
            <Button onClick={() => navigate("/produtos/novo")}>
              Novo produto
            </Button>
          </>
        }
      />

      <ProductFiltersBar
        filters={filters}
        categories={categories}
        onSearchChange={setSearch}
        onCategoryChange={setCategoryId}
        onStatusChange={setStatus}
        onBelowMinimumChange={setBelowMinimum}
      />

      {loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar produtos</AlertTitle>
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
              <PackageIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhum produto encontrado</EmptyTitle>
            <EmptyDescription>
              Ajuste os filtros ou cadastre um novo produto.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <ProductTable
            items={items}
            onView={(id) => navigate(`/produtos/${id}`)}
            onEdit={(id) => navigate(`/produtos/${id}/editar`)}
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
  )
}
