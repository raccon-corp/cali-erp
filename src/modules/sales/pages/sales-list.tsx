import { useNavigate } from "react-router-dom"

import { SaleFiltersBar } from "@/modules/sales/components/sale-filters"
import { SaleTable } from "@/modules/sales/components/sale-table"
import { useSales } from "@/modules/sales/hooks/use-sales"
import { useSalesOptions } from "@/modules/sales/hooks/use-sales-options"
import { formatCurrency, formatQuantity } from "@/lib/format"
import { PageHeader } from "@/components/page-header"
import { StatCard } from "@/components/stat-card"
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
import {
  CircleDollarSignIcon,
  ReceiptIcon,
  ShoppingCartIcon,
  WalletIcon,
} from "lucide-react"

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

export function SalesListPage() {
  const navigate = useNavigate()
  const sales = useSales()
  const options = useSalesOptions()

  const totalPages = Math.max(1, Math.ceil(sales.total / sales.pageSize))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Vendas"
        description="Histórico, faturamento e ações sobre as vendas."
        actions={
          <>
            <Button variant="secondary" onClick={() => navigate("/vendas/caixa")}>
              <WalletIcon data-icon="inline-start" />
              Caixa
            </Button>
            <Button onClick={() => navigate("/vendas/pdv")}>
              <ShoppingCartIcon data-icon="inline-start" />
              Novo PDV
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Faturamento"
          value={formatCurrency(sales.summary.revenue)}
          tone="primary"
          icon={CircleDollarSignIcon}
        />
        <StatCard
          label="Vendas"
          value={formatQuantity(sales.summary.count)}
          tone="info"
          icon={ReceiptIcon}
        />
        <StatCard
          label="Ticket médio"
          value={formatCurrency(sales.summary.averageTicket)}
          tone="success"
          icon={ShoppingCartIcon}
        />
        <StatCard
          label="Lucro bruto"
          value={formatCurrency(sales.summary.profit)}
          tone="warning"
          icon={WalletIcon}
        />
      </div>

      <SaleFiltersBar
        search={sales.search}
        status={sales.status}
        startDate={sales.startDate}
        endDate={sales.endDate}
        customerId={sales.customerId}
        paymentMethodId={sales.paymentMethodId}
        customers={options.customers}
        paymentMethods={options.paymentMethods}
        onSearchChange={sales.setSearch}
        onStatusChange={sales.setStatus}
        onStartDateChange={sales.setStartDate}
        onEndDateChange={sales.setEndDate}
        onCustomerChange={sales.setCustomerId}
        onPaymentMethodChange={sales.setPaymentMethodId}
      />

      {sales.loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : sales.error ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar vendas</AlertTitle>
          <AlertDescription>{sales.error}</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={sales.reload}>
              Tentar novamente
            </Button>
          </AlertAction>
        </Alert>
      ) : sales.items.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ReceiptIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhuma venda encontrada</EmptyTitle>
            <EmptyDescription>
              Ajuste os filtros ou realize uma nova venda no PDV.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <SaleTable
            items={sales.items}
            onView={(id) => navigate(`/vendas/${id}`)}
            onPrint={(id) => navigate(`/vendas/${id}/comprovante`)}
          />

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  text="Anterior"
                  onClick={(event) => {
                    event.preventDefault()
                    if (sales.page > 1) {
                      sales.setPage(sales.page - 1)
                    }
                  }}
                />
              </PaginationItem>

              {getVisiblePages(sales.page, totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <PaginationLink
                      isActive={item === sales.page}
                      onClick={(event) => {
                        event.preventDefault()
                        sales.setPage(item)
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
                    if (sales.page < totalPages) {
                      sales.setPage(sales.page + 1)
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
