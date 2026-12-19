import * as React from "react"

import { useNavigate, useParams } from "react-router-dom"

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

import { FinancialStatusBadge } from "@/modules/finance/components/financial-status-badge"
import { SettlementDialog } from "@/modules/finance/components/settlement-dialog"
import { useFinancialAccounts } from "@/modules/finance/hooks/use-financial-accounts"
import { usePayable } from "@/modules/finance/hooks/use-payable"
import { CancelPayableUseCase } from "@/modules/finance/use-cases/cancel-payable"
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format"
import type { PayableInstallment } from "@/modules/finance/schemas/payable"
import { ArrowLeftIcon, PencilIcon, WalletIcon, XCircleIcon } from "lucide-react"

export function PayableViewPage() {
  const { payableId } = useParams<{ payableId: string }>()
  const navigate = useNavigate()
  const { payable, loading, error, reload } = usePayable(payableId)
  const { accounts } = useFinancialAccounts()

  const cancelUseCase = React.useMemo(() => new CancelPayableUseCase(), [])

  const [paymentOpen, setPaymentOpen] = React.useState(false)
  const [payingInstallment, setPayingInstallment] =
    React.useState<PayableInstallment | null>(null)
  const [cancelOpen, setCancelOpen] = React.useState(false)

  const openPayment = (installment: PayableInstallment) => {
    setPayingInstallment(installment)
    setPaymentOpen(true)
  }

  const handleCancel = async () => {
    if (!payable) {
      return
    }

    const result = await cancelUseCase.execute(payable.id)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: "Conta a pagar cancelada.",
      type: "success",
    })
    setCancelOpen(false)
    reload()
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (error) {
    if (error === "Conta a pagar não encontrada.") {
      return (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <WalletIcon />
            </EmptyMedia>
            <EmptyTitle>Conta a pagar não encontrada</EmptyTitle>
            <EmptyDescription>
              A conta que você procura não existe ou foi removida.
            </EmptyDescription>
          </EmptyHeader>
          <Button
            variant="outline"
            onClick={() => navigate("/financeiro/contas-a-pagar")}
          >
            Voltar para contas a pagar
          </Button>
        </Empty>
      )
    }

    return (
      <Alert variant="destructive">
        <AlertTitle>Erro ao carregar conta</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline" onClick={reload}>
            Tentar novamente
          </Button>
        </AlertAction>
      </Alert>
    )
  }

  if (!payable) {
    return null
  }

  const remaining = payable.totalAmount - payable.paidAmount
  const cancellable = payable.status !== "cancelled" && remaining > 0
  const canCancel = payable.installments.every((item) => item.paidAmount === 0)

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Voltar"
          onClick={() => navigate("/financeiro/contas-a-pagar")}
        >
          <ArrowLeftIcon />
        </Button>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="font-heading truncate text-2xl font-semibold tracking-wider uppercase">
            {payable.code}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>{payable.supplierName ?? "Sem fornecedor"}</span>
            <FinancialStatusBadge status={payable.status} mode="payable" />
          </div>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:flex-nowrap">
          {cancellable && (
            <Button
              variant="outline"
              className="flex-1 sm:flex-none"
              onClick={() => navigate(`/financeiro/contas-a-pagar/${payable.id}/editar`)}
            >
              <PencilIcon data-icon="inline-start" />
              Editar
            </Button>
          )}
          {canCancel && payable.status !== "cancelled" && (
            <Button
              variant="destructive"
              className="flex-1 sm:flex-none"
              onClick={() => setCancelOpen(true)}
            >
              <XCircleIcon data-icon="inline-start" />
              Cancelar
            </Button>
          )}
        </div>
      </header>

      <Card tone="primary">
        <CardHeader>
          <CardTitle>Resumo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <SummaryItem label="Total" value={formatCurrency(payable.totalAmount)} />
            <SummaryItem label="Pago" value={formatCurrency(payable.paidAmount)} />
            <SummaryItem label="Restante" value={formatCurrency(remaining)} />
            <SummaryItem
              label="Categoria"
              value={payable.categoryName ?? "—"}
            />
            <SummaryItem
              label="Documento"
              value={payable.documentDate ? formatDate(`${payable.documentDate}T00:00:00`) : "—"}
            />
            <SummaryItem
              label="Competência"
              value={
                payable.competenceDate
                  ? formatDate(`${payable.competenceDate}T00:00:00`)
                  : "—"
              }
            />
            <SummaryItem
              label="Descrição"
              value={payable.description ?? "—"}
            />
            <SummaryItem
              label="Criada em"
              value={formatDateTime(payable.createdAt)}
            />
          </div>
          {payable.notes && (
            <p className="text-sm text-muted-foreground">{payable.notes}</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Parcelas</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nº</TableHead>
                <TableHead>Vencimento</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead className="text-right">Pago</TableHead>
                <TableHead className="text-right">Restante</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payable.installments.map((installment) => {
                const installmentRemaining =
                  installment.amount - installment.paidAmount

                return (
                  <TableRow key={installment.id}>
                    <TableCell>{installment.number}</TableCell>
                    <TableCell>
                      {formatDate(`${installment.dueDate}T00:00:00`)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(installment.amount)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(installment.paidAmount)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(installmentRemaining)}
                    </TableCell>
                    <TableCell>
                      <FinancialStatusBadge
                        status={installment.status}
                        dueDate={installment.dueDate}
                        mode="payable"
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        {installmentRemaining > 0 &&
                          installment.status !== "cancelled" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openPayment(installment)}
                            >
                              Pagar
                            </Button>
                          )}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de pagamentos</CardTitle>
        </CardHeader>
        <CardContent>
          {payable.payments.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum pagamento registrado.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Conta</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="text-right">Juros</TableHead>
                  <TableHead className="text-right">Multa</TableHead>
                  <TableHead className="text-right">Desconto</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payable.payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{formatDateTime(payment.paidAt)}</TableCell>
                    <TableCell>{payment.accountName ?? "—"}</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(payment.amount)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(payment.interestAmount)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(payment.fineAmount)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(payment.discountAmount)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <SettlementDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        mode="pay"
        installment={payingInstallment}
        accounts={accounts}
        onSaved={reload}
      />

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancelar conta a pagar"
        description={`Deseja cancelar a conta ${payable.code}?`}
        confirmLabel="Cancelar conta"
        destructive
        onConfirm={handleCancel}
      />
    </div>
  )
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {label}
      </span>
      <span className="font-medium">{value}</span>
    </div>
  )
}
