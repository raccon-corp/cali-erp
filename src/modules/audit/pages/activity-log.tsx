import { PageHeader } from "@/components/page-header"
import {
  useActivityLogs,
  type ActivityLogFiltersInput,
} from "@/modules/audit/hooks/use-activity-logs"
import { formatDateTime } from "@/lib/format"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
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
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ScrollTextIcon } from "lucide-react"

const EMPTY_FILTERS: ActivityLogFiltersInput = {
  module: "",
  entity: "",
  action: "",
  description: "",
  startDate: "",
  endDate: "",
}

function formatActor(userId: string | null): string {
  if (!userId) {
    return "Sistema"
  }

  return userId.slice(0, 8)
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

export function ActivityLogPage() {
  const {
    items,
    total,
    page,
    pageSize,
    loading,
    error,
    filters,
    reload,
    setPage,
    setFilters,
  } = useActivityLogs()

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  const updateFilter = (key: keyof ActivityLogFiltersInput, value: string) => {
    setFilters({ ...filters, [key]: value })
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Auditoria"
        description="Histórico de atividades e alterações no sistema."
      />

      <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <FieldGroup>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field>
              <FieldLabel>Módulo</FieldLabel>
              <Input
                value={filters.module}
                onChange={(event) => updateFilter("module", event.target.value)}
                placeholder="Ex.: settings"
              />
            </Field>
            <Field>
              <FieldLabel>Entidade</FieldLabel>
              <Input
                value={filters.entity}
                onChange={(event) => updateFilter("entity", event.target.value)}
                placeholder="Ex.: company_settings"
              />
            </Field>
            <Field>
              <FieldLabel>Ação</FieldLabel>
              <Input
                value={filters.action}
                onChange={(event) => updateFilter("action", event.target.value)}
                placeholder="Ex.: update"
              />
            </Field>
            <Field>
              <FieldLabel>Busca na descrição</FieldLabel>
              <Input
                value={filters.description}
                onChange={(event) =>
                  updateFilter("description", event.target.value)
                }
                placeholder="Descrição"
              />
            </Field>
            <Field>
              <FieldLabel>Data inicial</FieldLabel>
              <Input
                type="date"
                value={filters.startDate}
                onChange={(event) =>
                  updateFilter("startDate", event.target.value)
                }
              />
            </Field>
            <Field>
              <FieldLabel>Data final</FieldLabel>
              <Input
                type="date"
                value={filters.endDate}
                onChange={(event) => updateFilter("endDate", event.target.value)}
              />
            </Field>
          </div>

          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={() => setFilters(EMPTY_FILTERS)}>
              Limpar filtros
            </Button>
          </div>
        </FieldGroup>
      </div>

      {loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar auditoria</AlertTitle>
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
              <ScrollTextIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhuma atividade encontrada</EmptyTitle>
            <EmptyDescription>
              Ajuste os filtros ou realize operações no sistema.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data/hora</TableHead>
                <TableHead>Usuário</TableHead>
                <TableHead>Módulo</TableHead>
                <TableHead>Entidade</TableHead>
                <TableHead>Ação</TableHead>
                <TableHead>Descrição</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>{formatDateTime(log.createdAt)}</TableCell>
                  <TableCell>{formatActor(log.userId)}</TableCell>
                  <TableCell>{log.module}</TableCell>
                  <TableCell>{log.entity}</TableCell>
                  <TableCell>{log.action}</TableCell>
                  <TableCell className="max-w-md whitespace-normal">
                    {log.description ?? "—"}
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
