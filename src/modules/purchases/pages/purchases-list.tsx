import { useNavigate } from "react-router-dom"
import { PurchaseOrderFiltersBar } from "@/modules/purchases/components/purchase-order-filters"
import { PurchaseOrderTable } from "@/modules/purchases/components/purchase-order-table"
import { ReceiptTable } from "@/modules/purchases/components/receipt-table"
import { usePurchaseOrders } from "@/modules/purchases/hooks/use-purchase-orders"
import { usePurchaseReceipts } from "@/modules/purchases/hooks/use-purchase-receipts"
import { usePurchaseSummary } from "@/modules/purchases/hooks/use-purchase-summary"
import { useSupplierOptions } from "@/modules/purchases/hooks/use-supplier-options"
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
import { StatCard } from "@/components/stat-card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { PackageOpenIcon, ShoppingCartIcon, TruckIcon, UsersIcon } from "lucide-react"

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

function PaginationBar({
  page,
  totalPages,
  onChange,
}: {
  page: number
  totalPages: number
  onChange: (page: number) => void
}) {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            text="Anterior"
            onClick={(event) => {
              event.preventDefault()
              if (page > 1) {
                onChange(page - 1)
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
                  onChange(item)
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
                onChange(page + 1)
              }
            }}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

export function PurchasesPage() {
  const navigate = useNavigate()
  const orders = usePurchaseOrders()
  const receipts = usePurchaseReceipts()
  const { suppliers } = useSupplierOptions()
  const { summary } = usePurchaseSummary(0)

  const ordersTotalPages = Math.max(1, Math.ceil(orders.total / orders.pageSize))
  const receiptsTotalPages = Math.max(
    1,
    Math.ceil(receipts.total / receipts.pageSize),
  )

  const openOrders = summary
    ? summary.draft + summary.ordered + summary.partiallyReceived
    : 0
  const toReceive = summary ? summary.ordered + summary.partiallyReceived : 0
  const received = summary ? summary.received : 0

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Compras"
        description="Pedidos de compra, recebimentos e fornecedores."
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => navigate("/compras/fornecedores")}
            >
              <UsersIcon data-icon="inline-start" />
              Fornecedores
            </Button>
            <Button onClick={() => navigate("/compras/novo")}>
              <ShoppingCartIcon data-icon="inline-start" />
              Novo pedido
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Pedidos em aberto"
          value={String(openOrders)}
          tone="primary"
          icon={ShoppingCartIcon}
        />
        <StatCard
          label="A receber"
          value={String(toReceive)}
          tone="warning"
          icon={TruckIcon}
        />
        <StatCard
          label="Recebidos"
          value={String(received)}
          tone="success"
          icon={PackageOpenIcon}
        />
      </div>

      <Tabs defaultValue="pedidos">
        <TabsList>
          <TabsTrigger value="pedidos">Pedidos</TabsTrigger>
          <TabsTrigger value="recebimentos">Recebimentos</TabsTrigger>
        </TabsList>

        <TabsContent value="pedidos">
          <div className="flex flex-col gap-4">
            <PurchaseOrderFiltersBar
              status={orders.status}
              supplierId={orders.supplierId}
              fromDate={orders.fromDate}
              toDate={orders.toDate}
              suppliers={suppliers}
              onStatusChange={orders.changeStatus}
              onSupplierChange={orders.changeSupplier}
              onFromDateChange={orders.changeFromDate}
              onToDateChange={orders.changeToDate}
            />

            {orders.loading ? (
              <div className="flex flex-col gap-2">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : orders.error ? (
              <Alert variant="destructive">
                <AlertTitle>Erro ao carregar pedidos</AlertTitle>
                <AlertDescription>{orders.error}</AlertDescription>
                <AlertAction>
                  <Button size="sm" variant="outline" onClick={orders.reload}>
                    Tentar novamente
                  </Button>
                </AlertAction>
              </Alert>
            ) : orders.items.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <ShoppingCartIcon />
                  </EmptyMedia>
                  <EmptyTitle>Nenhum pedido encontrado</EmptyTitle>
                  <EmptyDescription>
                    Ajuste os filtros ou crie um novo pedido de compra.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <>
                <PurchaseOrderTable
                  items={orders.items}
                  onView={(id) => navigate(`/compras/${id}`)}
                />
                <PaginationBar
                  page={orders.page}
                  totalPages={ordersTotalPages}
                  onChange={orders.setPage}
                />
              </>
            )}
          </div>
        </TabsContent>

        <TabsContent value="recebimentos">
          <div className="flex flex-col gap-4">
            {receipts.loading ? (
              <div className="flex flex-col gap-2">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : receipts.error ? (
              <Alert variant="destructive">
                <AlertTitle>Erro ao carregar recebimentos</AlertTitle>
                <AlertDescription>{receipts.error}</AlertDescription>
                <AlertAction>
                  <Button size="sm" variant="outline" onClick={receipts.reload}>
                    Tentar novamente
                  </Button>
                </AlertAction>
              </Alert>
            ) : receipts.items.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <PackageOpenIcon />
                  </EmptyMedia>
                  <EmptyTitle>Nenhum recebimento</EmptyTitle>
                  <EmptyDescription>
                    Os recebimentos de pedidos de compra aparecerão aqui.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <>
                <ReceiptTable items={receipts.items} />
                <PaginationBar
                  page={receipts.page}
                  totalPages={receiptsTotalPages}
                  onChange={receipts.setPage}
                />
              </>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
