import * as React from "react"

import { useNavigate, useParams } from "react-router-dom"

import { PurchaseStatusBadge } from "@/modules/purchases/components/purchase-status-badge"
import { usePurchaseOrder } from "@/modules/purchases/hooks/use-purchase-order"
import { CancelPurchaseOrderUseCase } from "@/modules/purchases/use-cases/cancel-purchase-order"
import { formatCurrency, formatDate, formatDateTime, formatQuantity } from "@/lib/format"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import { toast } from "@/components/ui/toast"
import {
  ArrowLeftIcon,
  BanIcon,
  PackageOpenIcon,
  PencilIcon,
  ShoppingCartIcon,
} from "lucide-react"

export function PurchaseOrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const { order, loading, error, reload } = usePurchaseOrder(orderId)
  const cancelUseCase = React.useMemo(
    () => new CancelPurchaseOrderUseCase(),
    [],
  )

  const [cancelOpen, setCancelOpen] = React.useState(false)
  const [cancelling, setCancelling] = React.useState(false)

  const handleCancel = async () => {
    if (!order) {
      return
    }

    setCancelling(true)
    const result = await cancelUseCase.execute(order.id)
    setCancelling(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: "Pedido cancelado.",
      type: "success",
    })
    setCancelOpen(false)
    reload()
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Erro ao carregar pedido</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline" onClick={reload}>
            Tentar novamente
          </Button>
        </AlertAction>
      </Alert>
    )
  }

  if (!order) {
    return null
  }

  const canEdit = order.status === "draft"
  const canReceive =
    order.status === "ordered" || order.status === "partially_received"
  const canCancel = order.status === "draft" || order.status === "ordered"

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Voltar"
          onClick={() => navigate("/compras")}
        >
          <ArrowLeftIcon />
        </Button>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="font-heading truncate text-2xl font-semibold tracking-wider uppercase">
            {order.code}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>{order.supplierName}</span>
            <span>·</span>
            <span>Emissão {formatDate(order.orderDate)}</span>
            {order.expectedDate && (
              <>
                <span>·</span>
                <span>Previsão {formatDate(order.expectedDate)}</span>
              </>
            )}
            <PurchaseStatusBadge status={order.status} />
          </div>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:flex-nowrap">
          {canEdit && (
            <Button
              variant="outline"
              className="flex-1 sm:flex-none"
              onClick={() => navigate(`/compras/${order.id}/editar`)}
            >
              <PencilIcon data-icon="inline-start" />
              Editar
            </Button>
          )}

          {canReceive && (
            <Button
              className="flex-1 sm:flex-none"
              onClick={() => navigate(`/compras/${order.id}/receber`)}
            >
              <PackageOpenIcon data-icon="inline-start" />
              Receber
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCell label="Subtotal" value={formatCurrency(order.subtotal)} />
        <StatCell label="Desconto" value={formatCurrency(order.discountAmount)} />
        <StatCell label="Frete" value={formatCurrency(order.freightAmount)} />
        <StatCell
          label="Total"
          value={formatCurrency(order.total)}
          highlight
        />
      </div>

      <Card tone="info">
        <CardHeader>
          <CardTitle>Itens</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table containerClassName="md:max-h-none">
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead className="text-right">Custo</TableHead>
                  <TableHead className="text-right">Pedido</TableHead>
                  <TableHead className="text-right">Recebido</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium">
                          {item.productName}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          {item.productCode} · {item.sku}
                          {item.attributes !== "—" ? ` · ${item.attributes}` : ""}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(item.unitCost)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatQuantity(item.quantity)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatQuantity(item.receivedQuantity)}
                    </TableCell>
                    <TableCell className="text-right font-medium text-primary">
                      {formatCurrency(item.total)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recebimentos</CardTitle>
        </CardHeader>
        <CardContent>
          {order.receipts.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ShoppingCartIcon />
                </EmptyMedia>
                <EmptyTitle>Nenhum recebimento</EmptyTitle>
                <EmptyDescription>
                  Este pedido ainda não possui recebimentos registrados.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="overflow-x-auto">
              <Table containerClassName="md:max-h-none">
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Recebido em</TableHead>
                    <TableHead>Nota</TableHead>
                    <TableHead>Itens</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.receipts.map((receipt) => (
                    <TableRow key={receipt.id}>
                      <TableCell className="font-medium">
                        {receipt.code}
                      </TableCell>
                      <TableCell>
                        {formatDateTime(receipt.receivedAt)}
                      </TableCell>
                      <TableCell>{receipt.invoiceNumber ?? "—"}</TableCell>
                      <TableCell>{receipt.itemsCount}</TableCell>
                      <TableCell className="text-right font-medium text-primary">
                        {formatCurrency(receipt.total)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {order.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Observações</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">
              {order.notes}
            </p>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancelar pedido"
        description={`Deseja cancelar o pedido ${order.code}? Esta ação não poderá ser desfeita.`}
        confirmLabel={cancelling ? "Cancelando…" : "Cancelar pedido"}
        destructive
        onConfirm={handleCancel}
      />
    </div>
  )
}

function StatCell({
  label,
  value,
  highlight = false,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
      <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {label}
      </span>
      <span
        className={`block font-heading text-xl font-semibold ${highlight ? "text-primary" : ""}`}
      >
        {value}
      </span>
    </div>
  )
}
