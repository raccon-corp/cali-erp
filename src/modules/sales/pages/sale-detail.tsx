import * as React from "react"

import { useNavigate, useParams } from "react-router-dom"

import { useSaleDetail } from "@/modules/sales/hooks/use-sale-detail"
import { useAccounts } from "@/modules/sales/hooks/use-accounts"
import { useSalesOptions } from "@/modules/sales/hooks/use-sales-options"
import { CancelSaleUseCase } from "@/modules/sales/use-cases/cancel-sale"
import { RegisterSaleReturnUseCase } from "@/modules/sales/use-cases/register-sale-return"
import { formatCurrency, formatDateTime, formatQuantity } from "@/lib/format"
import { SaleStatusBadge } from "@/modules/sales/components/sale-table"
import { StatCard } from "@/components/stat-card"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DecimalInput } from "@/components/ui/decimal-input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import {
  ArrowLeftIcon,
  BanIcon,
  CircleDollarSignIcon,
  PrinterIcon,
  RotateCcwIcon,
  WalletIcon,
} from "lucide-react"

export function SaleDetailPage() {
  const { saleId } = useParams<{ saleId: string }>()
  const navigate = useNavigate()

  const { sale, loading, error, reload } = useSaleDetail(saleId)
  const { accounts } = useAccounts()
  const { paymentMethods } = useSalesOptions()

  const cancelUseCase = React.useMemo(() => new CancelSaleUseCase(), [])
  const returnUseCase = React.useMemo(() => new RegisterSaleReturnUseCase(), [])

  const [cancelOpen, setCancelOpen] = React.useState(false)
  const [cancelReason, setCancelReason] = React.useState("")
  const [returnOpen, setReturnOpen] = React.useState(false)
  const [returnReason, setReturnReason] = React.useState("")
  const [returnQuantities, setReturnQuantities] = React.useState<
    Record<string, string>
  >({})
  const [returnRestock, setReturnRestock] = React.useState<Record<string, boolean>>({})
  const [returnAccountId, setReturnAccountId] = React.useState<string>("")
  const [returnMethodId, setReturnMethodId] = React.useState<string>("")
  const [submitting, setSubmitting] = React.useState(false)

  const canCancel = sale?.status === "confirmed"
  const canReturn = sale?.status === "confirmed" || sale?.status === "partially_returned"

  const returnableItems = React.useMemo(
    () => (sale?.items ?? []).filter((item) => item.itemType === "variant" && item.variantId),
    [sale],
  )

  const returnRefund = returnableItems.reduce((acc, item) => {
    const qty = parseQuantity(returnQuantities[item.id])
    return acc + item.unitPrice * qty
  }, 0)

  const handleCancel = async () => {
    if (!sale) {
      return
    }

    setSubmitting(true)
    const result = await cancelUseCase.execute({
      saleId: sale.id,
      reason: cancelReason,
    })
    setSubmitting(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({ title: "Sucesso", description: "Venda cancelada.", type: "success" })
    setCancelOpen(false)
    reload()
  }

  const handleReturn = async () => {
    if (!sale) {
      return
    }

    const items = returnableItems
      .map((item) => {
        const qty = parseQuantity(returnQuantities[item.id])
        return {
          saleItemId: item.id,
          variantId: item.variantId!,
          quantity: qty,
          unitPrice: item.unitPrice,
          refundAmount: item.unitPrice * qty,
          restock: returnRestock[item.id] ?? true,
        }
      })
      .filter((item) => item.quantity > 0)

    if (items.length === 0) {
      toast.add({
        title: "Atenção",
        description: "Informe a quantidade de ao menos um item.",
        type: "warning",
      })
      return
    }

    setSubmitting(true)
    const result = await returnUseCase.execute({
      saleId: sale.id,
      reason: returnReason || undefined,
      notes: null,
      items,
      payments: [
        {
          accountId: returnAccountId || null,
          paymentMethodId: returnMethodId || null,
          amount: returnRefund,
        },
      ],
    })
    setSubmitting(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({ title: "Sucesso", description: "Devolução registrada.", type: "success" })
    setReturnOpen(false)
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
        <AlertTitle>Erro ao carregar venda</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline" onClick={reload}>
            Tentar novamente
          </Button>
        </AlertAction>
      </Alert>
    )
  }

  if (!sale) {
    return null
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Voltar"
          onClick={() => navigate("/vendas")}
        >
          <ArrowLeftIcon />
        </Button>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="font-heading truncate text-2xl font-semibold tracking-wider uppercase">
            {sale.code}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>{formatDateTime(sale.saleDate)}</span>
            {sale.customerName && (
              <>
                <span>·</span>
                <span>{sale.customerName}</span>
              </>
            )}
            <SaleStatusBadge status={sale.status} />
          </div>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:flex-nowrap">
          <Button
            variant="outline"
            className="flex-1 sm:flex-none"
            onClick={() => navigate(`/vendas/${sale.id}/comprovante`)}
          >
            <PrinterIcon data-icon="inline-start" />
            Imprimir
          </Button>
          {canReturn && (
            <Button
              variant="outline"
              className="flex-1 sm:flex-none"
              onClick={() => setReturnOpen(true)}
            >
              <RotateCcwIcon data-icon="inline-start" />
              Devolver
            </Button>
          )}
          {canCancel && (
            <Button
              variant="destructive"
              className="flex-1 sm:flex-none"
              onClick={() => setCancelOpen(true)}
            >
              <BanIcon data-icon="inline-start" />
              Cancelar
            </Button>
          )}
        </div>
      </header>

      {sale.cancelReason && (
        <Alert variant="destructive">
          <AlertTitle>Motivo do cancelamento</AlertTitle>
          <AlertDescription>{sale.cancelReason}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Total"
          value={formatCurrency(sale.total)}
          tone="primary"
          icon={CircleDollarSignIcon}
        />
        <StatCard
          label="Custo"
          value={formatCurrency(sale.costTotal)}
          tone="warning"
          icon={WalletIcon}
        />
        <StatCard
          label="Lucro bruto"
          value={formatCurrency(sale.grossProfit)}
          tone="success"
          icon={WalletIcon}
        />
        <StatCard
          label="Desconto"
          value={formatCurrency(sale.discountAmount)}
          tone="info"
          icon={CircleDollarSignIcon}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Itens</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Qtd.</TableHead>
                <TableHead>Preço unit.</TableHead>
                <TableHead>Desconto</TableHead>
                <TableHead>Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sale.items.map((item) => (
                <React.Fragment key={item.id}>
                  <TableRow>
                    <TableCell>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium">{item.description}</span>
                        {item.itemType === "kit" && (
                          <Badge variant="outline">Kit</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{formatQuantity(item.quantity)}</TableCell>
                    <TableCell>{formatCurrency(item.unitPrice)}</TableCell>
                    <TableCell>
                      {item.discountAmount > 0
                        ? `-${formatCurrency(item.discountAmount)}`
                        : "—"}
                    </TableCell>
                    <TableCell className="font-medium">{formatCurrency(item.total)}</TableCell>
                  </TableRow>
                  {item.components.length > 0 && (
                    <TableRow className="bg-muted/30">
                      <TableCell colSpan={5} className="py-2">
                        <ul className="flex flex-col gap-1 pl-4 text-xs text-muted-foreground">
                          {item.components.map((component) => (
                            <li key={component.id}>
                              {component.productName} ({component.sku}) —{" "}
                              {formatQuantity(component.quantity)} ×{" "}
                              {formatCurrency(component.unitCost)}
                            </li>
                          ))}
                        </ul>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pagamentos</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Forma</TableHead>
                <TableHead>Parcelas</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Taxa</TableHead>
                <TableHead>Líquido</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sale.payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>{payment.methodName}</TableCell>
                  <TableCell>{payment.installments}</TableCell>
                  <TableCell className="font-medium">
                    {formatCurrency(payment.amount)}
                  </TableCell>
                  <TableCell>
                    {payment.feePercent > 0 ? `${payment.feePercent}%` : "—"}
                  </TableCell>
                  <TableCell>{formatCurrency(payment.netAmount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Cancel dialog */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancelar venda</DialogTitle>
            <DialogDescription>
              Informe o motivo do cancelamento. O estoque e o financeiro serão
              estornados.
            </DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel>Motivo</FieldLabel>
            <Textarea
              value={cancelReason}
              onChange={(event) => setCancelReason(event.target.value)}
            />
          </Field>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelOpen(false)}>
              Voltar
            </Button>
            <Button
              variant="destructive"
              disabled={submitting || !cancelReason.trim()}
              onClick={() => void handleCancel()}
            >
              {submitting ? "Cancelando…" : "Cancelar venda"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Return dialog */}
      <Dialog open={returnOpen} onOpenChange={setReturnOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Devolver itens</DialogTitle>
            <DialogDescription>
              Informe a quantidade devolvida por item. O estoque e o financeiro
              serão estornados.
            </DialogDescription>
          </DialogHeader>

          <div className="flex max-h-72 flex-col gap-2 overflow-y-auto">
            {returnableItems.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum item passível de devolução nesta venda.
              </p>
            ) : (
              returnableItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-2 rounded-xl bg-secondary/40 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {item.description}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Vendido: {formatQuantity(item.quantity)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Field className="w-28">
                      <FieldLabel>Qtd. devolvida</FieldLabel>
                      <DecimalInput
                        value={returnQuantities[item.id] ?? ""}
                        onValueChange={(value) =>
                          setReturnQuantities((prev) => ({ ...prev, [item.id]: value }))
                        }
                        maxDecimals={3}
                      />
                    </Field>
                    <Field orientation="horizontal">
                      <FieldLabel>Repor estoque</FieldLabel>
                      <Switch
                        checked={returnRestock[item.id] ?? true}
                        onCheckedChange={(checked) =>
                          setReturnRestock((prev) => ({ ...prev, [item.id]: checked }))
                        }
                      />
                    </Field>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex flex-col gap-3">
            <Field>
              <FieldLabel>Motivo</FieldLabel>
              <Textarea
                value={returnReason}
                onChange={(event) => setReturnReason(event.target.value)}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel>Conta</FieldLabel>
                <Select
                  items={Object.fromEntries(accounts.map((a) => [a.id, a.name]))}
                  value={returnAccountId}
                  onValueChange={(value) => setReturnAccountId(value ?? "")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {accounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel>Forma de pagamento</FieldLabel>
                <Select
                  items={Object.fromEntries(
                    paymentMethods.map((method) => [method.id, method.name]),
                  )}
                  value={returnMethodId}
                  onValueChange={(value) => setReturnMethodId(value ?? "")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {paymentMethods.map((method) => (
                        <SelectItem key={method.id} value={method.id}>
                          {method.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-secondary/40 px-4 py-2">
              <span className="text-sm">Total a devolver</span>
              <span className="font-heading text-lg font-semibold text-primary">
                {formatCurrency(returnRefund)}
              </span>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setReturnOpen(false)}>
              Voltar
            </Button>
            <Button
              disabled={submitting || returnRefund <= 0}
              onClick={() => void handleReturn()}
            >
              {submitting ? "Devolvendo…" : "Confirmar devolução"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function parseQuantity(value: string | undefined): number {
  if (!value) {
    return 0
  }
  const normalized = value.replace(/\./g, "").replace(",", ".")
  const parsed = Number.parseFloat(normalized)
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0
}
