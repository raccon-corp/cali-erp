import * as React from "react"

import { useNavigate, useParams } from "react-router-dom"

import { useCustomerDetail } from "@/modules/customers/hooks/use-customer-detail"
import { useCustomerSegments } from "@/modules/customers/hooks/use-customer-segments"
import { SetCustomerActiveUseCase } from "@/modules/customers/use-cases/set-customer-active"
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format"
import { StatCard } from "@/components/stat-card"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import {
  ArrowLeftIcon,
  Building2Icon,
  CalendarIcon,
  PencilIcon,
  PowerIcon,
  PowerOffIcon,
  ReceiptIcon,
  ShoppingBagIcon,
  UserIcon,
  WalletIcon,
} from "lucide-react"

const SALE_STATUS_LABELS: Record<string, string> = {
  draft: "Rascunho",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  returned: "Devolvida",
  partially_returned: "Devolução parcial",
}

function SaleStatusBadge({ status }: { status: string }) {
  const variant =
    status === "confirmed"
      ? "success"
      : status === "cancelled"
        ? "destructive"
        : status === "returned" || status === "partially_returned"
          ? "warning"
          : "secondary"

  return <Badge variant={variant}>{SALE_STATUS_LABELS[status] ?? status}</Badge>
}

export function CustomerDetailPage() {
  const { customerId } = useParams<{ customerId: string }>()
  const navigate = useNavigate()

  const { customer, loading, error, reload } = useCustomerDetail(customerId)
  const segments = useCustomerSegments(customerId ?? "")

  const setActiveUseCase = React.useMemo(() => new SetCustomerActiveUseCase(), [])
  const [toggling, setToggling] = React.useState(false)
  const [toggleOpen, setToggleOpen] = React.useState(false)
  const [newNote, setNewNote] = React.useState("")
  const [addingNote, setAddingNote] = React.useState(false)

  const handleToggleActive = async () => {
    if (!customer) {
      return
    }

    setToggling(true)
    const result = await setActiveUseCase.execute(customer.id, !customer.isActive)
    setToggling(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: customer.isActive ? "Cliente desativado." : "Cliente ativado.",
      type: "success",
    })
    setToggleOpen(false)
    reload()
  }

  const handleAddNote = async () => {
    if (!newNote.trim()) {
      return
    }

    setAddingNote(true)
    const result = await segments.addNote(newNote)
    setAddingNote(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    setNewNote("")
    reload()
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Erro ao carregar cliente</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline" onClick={reload}>
            Tentar novamente
          </Button>
        </AlertAction>
      </Alert>
    )
  }

  if (!customer) {
    return null
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Voltar"
          onClick={() => navigate("/clientes")}
        >
          <ArrowLeftIcon />
        </Button>

        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            {customer.type === "company" ? (
              <Building2Icon className="size-6" />
            ) : (
              <UserIcon className="size-6" />
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="font-heading truncate text-2xl font-semibold tracking-wider uppercase">
              {customer.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>{customer.code}</span>
              {customer.document && (
                <>
                  <span>·</span>
                  <span>{customer.document}</span>
                </>
              )}
              {customer.isActive ? (
                <Badge variant="success">Ativo</Badge>
              ) : (
                <Badge variant="secondary">Inativo</Badge>
              )}
            </div>
          </div>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:flex-nowrap">
          <Button
            variant="outline"
            className="flex-1 sm:flex-none"
            onClick={() => navigate(`/clientes/${customer.id}/editar`)}
          >
            <PencilIcon data-icon="inline-start" />
            Editar
          </Button>
          <AlertDialog open={toggleOpen} onOpenChange={setToggleOpen}>
            <AlertDialogTrigger
              render={
                <Button variant={customer.isActive ? "outline" : "default"} className="flex-1 sm:flex-none">
                  {customer.isActive ? (
                    <PowerOffIcon data-icon="inline-start" />
                  ) : (
                    <PowerIcon data-icon="inline-start" />
                  )}
                  {customer.isActive ? "Desativar" : "Ativar"}
                </Button>
              }
            />
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {customer.isActive ? "Desativar cliente" : "Ativar cliente"}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {customer.isActive
                    ? `Deseja desativar o cliente "${customer.name}"?`
                    : `Deseja ativar o cliente "${customer.name}"?`}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  variant={customer.isActive ? "destructive" : "default"}
                  disabled={toggling}
                  onClick={() => void handleToggleActive()}
                >
                  {toggling ? "Aguarde…" : "Confirmar"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Total gasto"
          value={formatCurrency(customer.indicators.totalSpent)}
          tone="primary"
          icon={WalletIcon}
        />
        <StatCard
          label="Compras"
          value={String(customer.indicators.purchasesCount)}
          tone="info"
          icon={ShoppingBagIcon}
        />
        <StatCard
          label="Ticket médio"
          value={formatCurrency(customer.indicators.averageTicket)}
          tone="success"
          icon={ReceiptIcon}
        />
        <StatCard
          label="Última compra"
          value={
            customer.indicators.lastPurchaseAt
              ? formatDate(customer.indicators.lastPurchaseAt)
              : "—"
          }
          tone="warning"
          icon={CalendarIcon}
        />
      </div>

      <Tabs defaultValue="dados">
        <TabsList>
          <TabsTrigger value="dados">Dados</TabsTrigger>
          <TabsTrigger value="compras">Compras</TabsTrigger>
          <TabsTrigger value="observacoes">Observações</TabsTrigger>
          <TabsTrigger value="segmentos">Segmentos</TabsTrigger>
        </TabsList>

        <TabsContent value="dados">
          <Card>
            <CardHeader>
              <CardTitle>Dados cadastrais</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <DataItem label="Nome" value={customer.name} />
                <DataItem label="Nome fantasia" value={customer.tradeName} />
                <DataItem label="Tipo" value={customer.type === "company" ? "Empresa" : "Pessoa física"} />
                <DataItem label="Documento" value={customer.document} />
                <DataItem label="E-mail" value={customer.email} />
                <DataItem label="Telefone" value={customer.phone} />
                <DataItem label="Celular" value={customer.mobile} />
                <DataItem label="Nascimento" value={customer.birthDate ? formatDate(customer.birthDate) : null} />
                <DataItem
                  label="Endereço"
                  value={
                    [customer.street, customer.streetNumber, customer.district]
                      .filter(Boolean)
                      .join(", ") || null
                  }
                />
                <DataItem
                  label="Cidade/UF"
                  value={[customer.city, customer.state].filter(Boolean).join(" - ") || null}
                />
                <DataItem label="CEP" value={customer.zipCode} />
              </dl>
              {customer.notes && (
                <div className="mt-4">
                  <p className="text-sm font-medium">Notas</p>
                  <p className="text-sm text-muted-foreground">{customer.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compras">
          {customer.purchases.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ShoppingBagIcon />
                </EmptyMedia>
                <EmptyTitle>Nenhuma compra</EmptyTitle>
                <EmptyDescription>
                  Este cliente ainda não possui vendas registradas.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customer.purchases.map((purchase) => (
                  <TableRow key={purchase.saleId}>
                    <TableCell>{purchase.code}</TableCell>
                    <TableCell>{formatDateTime(purchase.saleDate)}</TableCell>
                    <TableCell className="font-medium text-primary">
                      {formatCurrency(purchase.total)}
                    </TableCell>
                    <TableCell>
                      <SaleStatusBadge status={purchase.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TabsContent>

        <TabsContent value="observacoes">
          <Card>
            <CardHeader>
              <CardTitle>Nova observação</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <Textarea
                  value={newNote}
                  onChange={(event) => setNewNote(event.target.value)}
                  placeholder="Registre uma observação sobre o cliente…"
                />
                <div className="flex justify-end">
                  <Button
                    disabled={addingNote || !newNote.trim()}
                    onClick={() => void handleAddNote()}
                  >
                    {addingNote ? "Salvando…" : "Adicionar"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {customer.observations.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Nenhuma observação registrada.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2">
              {customer.observations.map((note) => (
                <li
                  key={note.id}
                  className="flex flex-col gap-1 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
                >
                  <p className="text-sm">{note.note}</p>
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(note.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="segmentos">
          <Card>
            <CardHeader>
              <CardTitle>Segmentos</CardTitle>
            </CardHeader>
            <CardContent>
              {segments.loading ? (
                <Skeleton className="h-20 w-full" />
              ) : (
                <div className="flex flex-col gap-2">
                  {segments.segments.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Nenhum segmento disponível.
                    </p>
                  ) : (
                    segments.segments.map((segment) => {
                      const checked = customer.segments.some(
                        (item) => item.id === segment.id,
                      )
                      return (
                        <label
                          key={segment.id}
                          className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-muted/50"
                        >
                          <input
                            type="checkbox"
                            className="size-4"
                            checked={checked}
                            onChange={() => {
                              const next = checked
                                ? customer.segments
                                    .filter((item) => item.id !== segment.id)
                                    .map((item) => item.id)
                                : [...customer.segments.map((item) => item.id), segment.id]
                              void segments.setCustomerSegments(next).then((result) => {
                                if (result.error) {
                                  toast.add({
                                    title: "Erro",
                                    description: result.message,
                                    type: "error",
                                  })
                                } else {
                                  reload()
                                }
                              })
                            }}
                          />
                          <span className="text-sm">{segment.name}</span>
                        </label>
                      )
                    })
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function DataItem({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs font-medium text-muted-foreground uppercase">{label}</dt>
      <dd className="text-sm">{value || "—"}</dd>
    </div>
  )
}
