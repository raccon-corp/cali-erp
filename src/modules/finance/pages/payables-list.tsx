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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { FinancialStatusBadge } from "@/modules/finance/components/financial-status-badge"
import { useFinanceLookups } from "@/modules/finance/hooks/use-finance-lookups"
import { useFinancialCategories } from "@/modules/finance/hooks/use-financial-categories"
import { usePayables } from "@/modules/finance/hooks/use-payables"
import { formatCurrency } from "@/lib/format"
import type { PayableFilters } from "@/modules/finance/schemas/payable"
import type { PayableListItem } from "@/modules/finance/schemas/payable"
import { EyeIcon, PlusIcon, TriangleAlertIcon, WalletIcon } from "lucide-react"

const ALL = "__all__"

const STATUS_LABELS: Record<PayableFilters["status"], string> = {
  all: "Todos",
  open: "Em aberto",
  overdue: "Vencido",
  paid: "Pago",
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

export function PayablesPage() {
  const navigate = useNavigate()
  const payables = usePayables()
  const { suppliers } = useFinanceLookups()
  const { categories } = useFinancialCategories()

  const totalPages = Math.max(1, Math.ceil(payables.total / payables.pageSize))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Contas a pagar"
        description="Gerencie as obrigações financeiras da empresa."
        actions={
          <Button onClick={() => navigate("/financeiro/contas-a-pagar/nova")}>
            <PlusIcon data-icon="inline-start" />
            Nova conta a pagar
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Em aberto"
          value={formatCurrency(payables.kpis.open)}
          tone="primary"
          icon={WalletIcon}
        />
        <StatCard
          label="Vencendo em 7 dias"
          value={formatCurrency(payables.kpis.dueIn7Days)}
          tone="warning"
        />
        <StatCard
          label="Vencido"
          value={formatCurrency(payables.kpis.overdue)}
          tone="warning"
          icon={TriangleAlertIcon}
        />
      </div>

      <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2 lg:grid-cols-4">
        <Field>
          <FieldLabel>Busca</FieldLabel>
          <Input
            value={payables.filters.search}
            onChange={(event) => payables.setSearch(event.target.value)}
            placeholder="Código ou descrição"
          />
        </Field>

        <Field>
          <FieldLabel>Status</FieldLabel>
          <Select
            items={STATUS_LABELS}
            value={payables.filters.status}
            onValueChange={(value) =>
              payables.setStatus((value ?? "all") as PayableFilters["status"])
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
          <FieldLabel>Fornecedor</FieldLabel>
          <Select
            items={Object.fromEntries(
              [
                [ALL, "Todos"],
                ...suppliers.map((supplier) => [supplier.id, supplier.name]),
              ] as [string, string][],
            )}
            value={payables.filters.supplierId ?? ALL}
            onValueChange={(value) =>
              payables.setSupplierId(value && value !== ALL ? value : null)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={ALL}>Todos</SelectItem>
                {suppliers.map((supplier) => (
                  <SelectItem key={supplier.id} value={supplier.id}>
                    {supplier.name}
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
            value={payables.filters.categoryId ?? ALL}
            onValueChange={(value) =>
              payables.setCategoryId(value && value !== ALL ? value : null)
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
            value={payables.filters.dueStart ?? ""}
            onChange={(event) =>
              payables.setDueStart(event.target.value || null)
            }
          />
        </Field>

        <Field>
          <FieldLabel>Vencimento até</FieldLabel>
          <Input
            type="date"
            value={payables.filters.dueEnd ?? ""}
            onChange={(event) => payables.setDueEnd(event.target.value || null)}
          />
        </Field>
      </div>

      {payables.loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : payables.error ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar contas a pagar</AlertTitle>
          <AlertDescription>{payables.error}</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={payables.reload}>
              Tentar novamente
            </Button>
          </AlertAction>
        </Alert>
      ) : payables.items.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <WalletIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhuma conta a pagar</EmptyTitle>
            <EmptyDescription>
              Ajuste os filtros ou cadastre uma nova conta a pagar.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <PayableTable
            items={payables.items}
            onView={(id) => navigate(`/financeiro/contas-a-pagar/${id}`)}
          />

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  text="Anterior"
                  onClick={(event) => {
                    event.preventDefault()
                    if (payables.page > 1) {
                      payables.setPage(payables.page - 1)
                    }
                  }}
                />
              </PaginationItem>
              {getVisiblePages(payables.page, totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <PaginationLink
                      isActive={item === payables.page}
                      onClick={(event) => {
                        event.preventDefault()
                        payables.setPage(item)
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
                    if (payables.page < totalPages) {
                      payables.setPage(payables.page + 1)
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

function PayableTable({
  items,
  onView,
}: {
  items: PayableListItem[]
  onView: (id: string) => void
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Código</TableHead>
          <TableHead>Fornecedor</TableHead>
          <TableHead>Descrição</TableHead>
          <TableHead className="text-right">Total</TableHead>
          <TableHead className="text-right">Pago</TableHead>
          <TableHead className="text-right">Restante</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="font-medium">{item.code}</TableCell>
            <TableCell>{item.supplierName ?? "—"}</TableCell>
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
              <FinancialStatusBadge status={item.status} mode="payable" />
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
