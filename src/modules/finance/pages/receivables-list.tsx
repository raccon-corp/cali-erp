import * as React from "react"

import { useNavigate } from "react-router-dom"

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { CardSettlementDialog } from "@/modules/finance/components/card-settlement-dialog"
import { FinancialStatusBadge } from "@/modules/finance/components/financial-status-badge"
import { useFinanceLookups } from "@/modules/finance/hooks/use-finance-lookups"
import { useFinancialAccounts } from "@/modules/finance/hooks/use-financial-accounts"
import { useFinancialCategories } from "@/modules/finance/hooks/use-financial-categories"
import { useReceivables } from "@/modules/finance/hooks/use-receivables"
import { formatCurrency, formatDate } from "@/lib/format"
import type { ReceivableFilters } from "@/modules/finance/schemas/receivable"
import type { ReceivableListItem } from "@/modules/finance/schemas/receivable"
import type { CardReceivableListItem } from "@/modules/finance/schemas/receivable"
import {
  CreditCardIcon,
  EyeIcon,
  PlusIcon,
  TriangleAlertIcon,
  WalletIcon,
} from "lucide-react"

const ALL = "__all__"

const STATUS_LABELS: Record<ReceivableFilters["status"], string> = {
  all: "Todos",
  open: "Em aberto",
  overdue: "Vencido",
  paid: "Recebido",
  cancelled: "Cancelado",
}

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

export function ReceivablesPage() {
  const navigate = useNavigate()
  const receivables = useReceivables()
  const { customers } = useFinanceLookups()
  const { categories } = useFinancialCategories()
  const { accounts } = useFinancialAccounts()

  const [tab, setTab] = React.useState("contas")
  const [settlementOpen, setSettlementOpen] = React.useState(false)
  const [settling, setSettling] =
    React.useState<CardReceivableListItem | null>(null)

  const totalPages = Math.max(
    1,
    Math.ceil(receivables.total / receivables.pageSize),
  )
  const cardTotalPages = Math.max(
    1,
    Math.ceil(receivables.cardTotal / receivables.cardPageSize),
  )

  const openSettlement = (item: CardReceivableListItem) => {
    setSettling(item)
    setSettlementOpen(true)
  }

  const handleSaved = () => {
    receivables.reload()
    receivables.reloadCards()
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Contas a receber"
        description="Recebíveis, cartões e conciliação bancária."
        actions={
          <Button onClick={() => navigate("/financeiro/contas-a-receber/nova")}>
            <PlusIcon data-icon="inline-start" />
            Nova conta a receber
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="A receber"
          value={formatCurrency(receivables.kpis.open)}
          tone="primary"
          icon={WalletIcon}
        />
        <StatCard
          label="Recebido"
          value={formatCurrency(receivables.kpis.received)}
          tone="success"
        />
        <StatCard
          label="Vencido"
          value={formatCurrency(receivables.kpis.overdue)}
          tone="warning"
          icon={TriangleAlertIcon}
        />
      </div>

      <Tabs value={tab} onValueChange={(value) => setTab(String(value))}>
        <TabsList>
          <TabsTrigger value="contas">Contas a receber</TabsTrigger>
          <TabsTrigger value="cartao">Recebíveis de cartão</TabsTrigger>
          <TabsTrigger value="conciliacao">Conciliação</TabsTrigger>
        </TabsList>

        <TabsContent value="contas">
          <ReceivablesTab
            receivables={receivables}
            customers={customers}
            categories={categories}
            totalPages={totalPages}
            onView={(id) => navigate(`/financeiro/contas-a-receber/${id}`)}
          />
        </TabsContent>

        <TabsContent value="cartao">
          <CardTab
            receivables={receivables}
            totalPages={cardTotalPages}
            onSettle={openSettlement}
            pendingOnly={false}
          />
        </TabsContent>

        <TabsContent value="conciliacao">
          <CardTab
            receivables={receivables}
            totalPages={cardTotalPages}
            onSettle={openSettlement}
            pendingOnly
          />
        </TabsContent>
      </Tabs>

      <CardSettlementDialog
        open={settlementOpen}
        onOpenChange={setSettlementOpen}
        installment={settling}
        accounts={accounts}
        onSaved={handleSaved}
      />
    </div>
  )
}

function ReceivablesTab({
  receivables,
  customers,
  categories,
  totalPages,
  onView,
}: {
  receivables: ReturnType<typeof useReceivables>
  customers: { id: string; name: string }[]
  categories: { id: string; name: string }[]
  totalPages: number
  onView: (id: string) => void
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2 lg:grid-cols-4">
        <Field>
          <FieldLabel>Busca</FieldLabel>
          <Input
            value={receivables.filters.search}
            onChange={(event) => receivables.setSearch(event.target.value)}
            placeholder="Código ou descrição"
          />
        </Field>

        <Field>
          <FieldLabel>Status</FieldLabel>
          <Select
            items={STATUS_LABELS}
            value={receivables.filters.status}
            onValueChange={(value) =>
              receivables.setStatus(
                (value ?? "all") as ReceivableFilters["status"],
              )
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {(
                  ["all", "open", "overdue", "paid", "cancelled"] as const
                ).map((status) => (
                  <SelectItem key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>Cliente</FieldLabel>
          <Select
            items={Object.fromEntries(
              [
                [ALL, "Todos"],
                ...customers.map((customer) => [customer.id, customer.name]),
              ] as [string, string][],
            )}
            value={receivables.filters.customerId ?? ALL}
            onValueChange={(value) =>
              receivables.setCustomerId(value && value !== ALL ? value : null)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={ALL}>Todos</SelectItem>
                {customers.map((customer) => (
                  <SelectItem key={customer.id} value={customer.id}>
                    {customer.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>Categoria</FieldLabel>
          <Select
            items={Object.fromEntries(
              [
                [ALL, "Todas"],
                ...categories.map((category) => [category.id, category.name]),
              ] as [string, string][],
            )}
            value={receivables.filters.categoryId ?? ALL}
            onValueChange={(value) =>
              receivables.setCategoryId(value && value !== ALL ? value : null)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={ALL}>Todas</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>Vencimento de</FieldLabel>
          <Input
            type="date"
            value={receivables.filters.dueStart ?? ""}
            onChange={(event) =>
              receivables.setDueStart(event.target.value || null)
            }
          />
        </Field>

        <Field>
          <FieldLabel>Vencimento até</FieldLabel>
          <Input
            type="date"
            value={receivables.filters.dueEnd ?? ""}
            onChange={(event) =>
              receivables.setDueEnd(event.target.value || null)
            }
          />
        </Field>
      </div>

      {receivables.loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : receivables.error ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar contas a receber</AlertTitle>
          <AlertDescription>{receivables.error}</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={receivables.reload}>
              Tentar novamente
            </Button>
          </AlertAction>
        </Alert>
      ) : receivables.items.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <WalletIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhuma conta a receber</EmptyTitle>
            <EmptyDescription>
              Ajuste os filtros ou cadastre uma nova conta a receber.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <ReceivableTable
            items={receivables.items}
            onView={onView}
          />
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  text="Anterior"
                  onClick={(event) => {
                    event.preventDefault()
                    if (receivables.page > 1) {
                      receivables.setPage(receivables.page - 1)
                    }
                  }}
                />
              </PaginationItem>
              {getVisiblePages(receivables.page, totalPages).map(
                (item, index) =>
                  item === "ellipsis" ? (
                    <PaginationItem key={`ellipsis-${index}`}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  ) : (
                    <PaginationItem key={item}>
                      <PaginationLink
                        isActive={item === receivables.page}
                        onClick={(event) => {
                          event.preventDefault()
                          receivables.setPage(item)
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
                    if (receivables.page < totalPages) {
                      receivables.setPage(receivables.page + 1)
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

function ReceivableTable({
  items,
  onView,
}: {
  items: ReceivableListItem[]
  onView: (id: string) => void
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Código</TableHead>
          <TableHead>Cliente</TableHead>
          <TableHead>Descrição</TableHead>
          <TableHead className="text-right">Total</TableHead>
          <TableHead className="text-right">Recebido</TableHead>
          <TableHead className="text-right">Restante</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="font-medium">{item.code}</TableCell>
            <TableCell>{item.customerName ?? "—"}</TableCell>
            <TableCell className="max-w-xs truncate">
              {item.description ?? "—"}
            </TableCell>
            <TableCell className="text-right">
              {formatCurrency(item.totalAmount)}
            </TableCell>
            <TableCell className="text-right">
              {formatCurrency(item.paidAmount)}
            </TableCell>
            <TableCell className="text-right font-medium">
              {formatCurrency(item.totalAmount - item.paidAmount)}
            </TableCell>
            <TableCell>
              <FinancialStatusBadge status={item.status} mode="receivable" />
            </TableCell>
            <TableCell>
              <div className="flex items-center justify-end gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Ver"
                  onClick={() => onView(item.id)}
                >
                  <EyeIcon />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function CardTab({
  receivables,
  totalPages,
  onSettle,
  pendingOnly,
}: {
  receivables: ReturnType<typeof useReceivables>
  totalPages: number
  onSettle: (item: CardReceivableListItem) => void
  pendingOnly: boolean
}) {
  const items = pendingOnly
    ? receivables.cardItems.filter(
        (item) => item.status !== "paid" && item.status !== "cancelled",
      )
    : receivables.cardItems

  return (
    <div className="flex flex-col gap-4">
      {receivables.cardLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : receivables.cardError ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar recebíveis de cartão</AlertTitle>
          <AlertDescription>{receivables.cardError}</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={receivables.reloadCards}>
              Tentar novamente
            </Button>
          </AlertAction>
        </Alert>
      ) : items.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CreditCardIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhum recebível de cartão</EmptyTitle>
            <EmptyDescription>
              Não há parcelas de cartão para exibir.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Parcela</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead className="text-right">Líquido</TableHead>
                <TableHead>Prev. liquidação</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.code}</TableCell>
                  <TableCell>{item.customerName ?? "—"}</TableCell>
                  <TableCell>{item.number}</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(item.amount)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(item.netAmount)}
                  </TableCell>
                  <TableCell>
                    {item.expectedSettlementDate
                      ? formatDate(
                          `${item.expectedSettlementDate}T00:00:00`,
                        )
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <FinancialStatusBadge
                      status={item.status}
                      mode="receivable"
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      {item.status !== "paid" && item.status !== "cancelled" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onSettle(item)}
                        >
                          Liquidar
                        </Button>
                      )}
                    </div>
                  </TableCell>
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
                    if (receivables.cardPage > 1) {
                      receivables.setCardPage(receivables.cardPage - 1)
                    }
                  }}
                />
              </PaginationItem>
              {getVisiblePages(receivables.cardPage, totalPages).map(
                (item, index) =>
                  item === "ellipsis" ? (
                    <PaginationItem key={`ellipsis-${index}`}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  ) : (
                    <PaginationItem key={item}>
                      <PaginationLink
                        isActive={item === receivables.cardPage}
                        onClick={(event) => {
                          event.preventDefault()
                          receivables.setCardPage(item)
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
                    if (receivables.cardPage < totalPages) {
                      receivables.setCardPage(receivables.cardPage + 1)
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
