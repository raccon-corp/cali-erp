import * as React from "react"

import { useNavigate, useSearchParams } from "react-router-dom"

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
import { PaymentMethodsTab } from "@/modules/pricing/components/payment-methods-tab"
import { PriceAdjustmentsTable } from "@/modules/pricing/components/price-adjustments-table"
import { PricingFiltersBar } from "@/modules/pricing/components/pricing-filters"
import { PricingSettingsForm } from "@/modules/pricing/components/pricing-settings-form"
import { PricingTable } from "@/modules/pricing/components/pricing-table"
import { TaxesTab } from "@/modules/pricing/components/taxes-tab"
import { useCategories } from "@/modules/products/hooks/use-categories"
import { useVariantPricingList } from "@/modules/pricing/hooks/use-variant-pricing-list"
import { TagIcon, SlidersHorizontalIcon } from "lucide-react"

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

const SELECTED_VARIANTS_KEY = "cali:pricing:selected-variants"

const VALID_TABS = ["prices", "adjustments", "taxes", "payments", "settings"]

export function PricingPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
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
    setPage,
  } = useVariantPricingList()

  const [selectedIds, setSelectedIds] = React.useState<string[]>([])

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  const tabParam = searchParams.get("tab")
  const defaultTab = VALID_TABS.includes(tabParam ?? "")
    ? (tabParam as (typeof VALID_TABS)[number])
    : "prices"

  const openAdjustment = () => {
    try {
      sessionStorage.setItem(
        SELECTED_VARIANTS_KEY,
        JSON.stringify(selectedIds),
      )
    } catch {
      // ignora falhas de escrita
    }

    navigate("/precos/reajustar", { state: { selectedIds } })
  }

  const toggleSelect = (variantId: string) => {
    setSelectedIds((prev) =>
      prev.includes(variantId)
        ? prev.filter((id) => id !== variantId)
        : [...prev, variantId],
    )
  }

  const toggleSelectAll = (variantIds: string[]) => {
    setSelectedIds(variantIds)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Preços"
        description="Formação de preços, custos, margens e reajustes."
        actions={
          <Button onClick={openAdjustment}>
            <SlidersHorizontalIcon data-icon="inline-start" />
            Reajustar preços
          </Button>
        }
      />

      <Tabs defaultValue={defaultTab}>
        <TabsList>
          <TabsTrigger value="prices">Preços</TabsTrigger>
          <TabsTrigger value="adjustments">Reajustes</TabsTrigger>
          <TabsTrigger value="taxes">Impostos</TabsTrigger>
          <TabsTrigger value="payments">Formas de pagamento</TabsTrigger>
          <TabsTrigger value="settings">Configurações</TabsTrigger>
        </TabsList>

        <TabsContent value="prices" className="flex flex-col gap-4 pt-6">
          <PricingFiltersBar
            filters={filters}
            categories={categories}
            onSearchChange={setSearch}
            onCategoryChange={setCategoryId}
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
              <AlertTitle>Erro ao carregar preços</AlertTitle>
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
                  <TagIcon />
                </EmptyMedia>
                <EmptyTitle>Nenhuma variação encontrada</EmptyTitle>
                <EmptyDescription>
                  Ajuste os filtros ou cadastre produtos para definir preços.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <>
              <PricingTable
                items={items}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelect}
                onToggleSelectAll={toggleSelectAll}
                onEdit={(variantId) => navigate(`/precos/${variantId}`)}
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
        </TabsContent>

        <TabsContent value="adjustments" className="pt-6">
          <PriceAdjustmentsTable />
        </TabsContent>

        <TabsContent value="taxes" className="pt-6">
          <TaxesTab />
        </TabsContent>

        <TabsContent value="payments" className="pt-6">
          <PaymentMethodsTab />
        </TabsContent>

        <TabsContent value="settings" className="pt-6">
          <PricingSettingsForm />
        </TabsContent>
      </Tabs>
    </div>
  )
}
