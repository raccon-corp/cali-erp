import { useNavigate } from "react-router-dom"

import { KitFiltersBar } from "@/modules/kits/components/kit-filters"
import { KitTable } from "@/modules/kits/components/kit-table"
import { PromotionTable } from "@/modules/kits/components/promotion-table"
import { useKits } from "@/modules/kits/hooks/use-kits"
import { usePromotions } from "@/modules/kits/hooks/use-promotions"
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
import { PackageIcon, TagIcon } from "lucide-react"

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

function Pager({
  page,
  total,
  pageSize,
  onPageChange,
}: {
  page: number
  total: number
  pageSize: number
  onPageChange: (page: number) => void
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  if (totalPages <= 1) {
    return null
  }

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            text="Anterior"
            onClick={(event) => {
              event.preventDefault()
              if (page > 1) {
                onPageChange(page - 1)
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
                  onPageChange(item)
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
                onPageChange(page + 1)
              }
            }}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

export function KitsPage() {
  const navigate = useNavigate()
  const kits = useKits()
  const promotions = usePromotions()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Kits e promoções"
        description="Monte kits, comprove custos e crie promoções."
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => navigate("/kits/promocoes/nova")}
            >
              <TagIcon data-icon="inline-start" />
              Nova promoção
            </Button>
            <Button onClick={() => navigate("/kits/novo")}>Novo kit</Button>
          </>
        }
      />

      <Tabs defaultValue="kits">
        <TabsList>
          <TabsTrigger value="kits">Kits</TabsTrigger>
          <TabsTrigger value="promocoes">Promoções</TabsTrigger>
        </TabsList>

        <TabsContent value="kits">
          <div className="flex flex-col gap-6">
            <KitFiltersBar
              search={kits.search}
              status={kits.status}
              onSearchChange={kits.setSearch}
              onStatusChange={kits.setStatus}
            />

            {kits.loading ? (
              <div className="flex flex-col gap-2">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : kits.error ? (
              <Alert variant="destructive">
                <AlertTitle>Erro ao carregar kits</AlertTitle>
                <AlertDescription>{kits.error}</AlertDescription>
                <AlertAction>
                  <Button size="sm" variant="outline" onClick={kits.reload}>
                    Tentar novamente
                  </Button>
                </AlertAction>
              </Alert>
            ) : kits.items.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <PackageIcon />
                  </EmptyMedia>
                  <EmptyTitle>Nenhum kit encontrado</EmptyTitle>
                  <EmptyDescription>
                    Ajuste os filtros ou cadastre um novo kit.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <>
                <KitTable
                  items={kits.items}
                  onView={(id) => navigate(`/kits/${id}`)}
                  onEdit={(id) => navigate(`/kits/${id}/editar`)}
                  onChanged={kits.reload}
                />
                <Pager
                  page={kits.page}
                  total={kits.total}
                  pageSize={kits.pageSize}
                  onPageChange={kits.setPage}
                />
              </>
            )}
          </div>
        </TabsContent>

        <TabsContent value="promocoes">
          <div className="flex flex-col gap-6">
            {promotions.loading ? (
              <div className="flex flex-col gap-2">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : promotions.error ? (
              <Alert variant="destructive">
                <AlertTitle>Erro ao carregar promoções</AlertTitle>
                <AlertDescription>{promotions.error}</AlertDescription>
                <AlertAction>
                  <Button size="sm" variant="outline" onClick={promotions.reload}>
                    Tentar novamente
                  </Button>
                </AlertAction>
              </Alert>
            ) : promotions.items.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <TagIcon />
                  </EmptyMedia>
                  <EmptyTitle>Nenhuma promoção</EmptyTitle>
                  <EmptyDescription>
                    Crie promoções para impulsionar suas vendas.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <>
                <PromotionTable
                  items={promotions.items}
                  onEdit={(id) => navigate(`/kits/promocoes/${id}/editar`)}
                  onChanged={promotions.reload}
                />
                <Pager
                  page={promotions.page}
                  total={promotions.total}
                  pageSize={promotions.pageSize}
                  onPageChange={promotions.setPage}
                />
              </>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
