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

import { CardSettlementDialog } from "@/modules/finance/components/card-settlement-dialog"
import { FinancialStatusBadge } from "@/modules/finance/components/financial-status-badge"
import { SettlementDialog } from "@/modules/finance/components/settlement-dialog"
import { useFinancialAccounts } from "@/modules/finance/hooks/use-financial-accounts"
import { useReceivable } from "@/modules/finance/hooks/use-receivable"
import { CancelReceivableUseCase } from "@/modules/finance/use-cases/cancel-receivable"
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format"
import {
  RECEIVABLE_KIND_LABELS,
} from "@/modules/finance/lib/financial-labels"
import type { ReceivableInstallment } from "@/modules/finance/schemas/receivable"
import { ArrowLeftIcon, PencilIcon, WalletIcon, XCircleIcon } from "lucide-react"

export function ReceivableViewPage() {
  const { receivableId } = useParams<{ receivableId: string }>()
  const navigate = useNavigate()
  const { receivable, loading, error, reload } = useReceivable(receivableId)
  const { accounts } = useFinancialAccounts()

  const cancelUseCase = React.useMemo(() => new CancelReceivableUseCase(), [])

  const [receiveOpen, setReceiveOpen] = React.useState(false)
  const [receivingInstallment, setReceivingInstallment] =
    React.useState<ReceivableInstallment | null>(null)
  const [settlementOpen, setSettlementOpen] = React.useState(false)
  const [settling, setSettling] = React.useState<ReceivableInstallment | null>(
    null,
  )
  const [cancelOpen, setCancelOpen] = React.useState(false)

  const openReceive = (installment: ReceivableInstallment) => {
    setReceivingInstallment(installment)
    setReceiveOpen(true)
  }

  const openSettlement = (installment: ReceivableInstallment) => {
    setSettling(installment)
    setSettlementOpen(true)
  }

  const handleCancel = async () => {
    if (!receivable) {
      return
    }

    const result = await cancelUseCase.execute(receivable.id)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: "Conta a receber cancelada.",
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
    if (error === "Conta a receber não encontrada.") {
      return (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <WalletIcon />
            </EmptyMedia>
            <EmptyTitle>Conta a receber não encontrada</EmptyTitle>
            <EmptyDescription>
              A conta que você procura não existe ou foi removida.
            </EmptyDescription>
          </EmptyHeader>
          <Button
            variant="outline"
            onClick={() => navigate("/financeiro/contas-a-receber")}
          >
            Voltar para contas a receber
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

  if (!receivable) {
    return null
  }

  const remaining = receivable.totalAmount - receivable.paidAmount
  const cancellable = receivable.status !== "cancelled" && remaining > 0
  const canCancel = receivable.installments.every(
    (item) => item.paidAmount === 0,
  )

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Voltar"
          onClick={() => navigate("/financeiro/contas-a-receber")}
        >
          <ArrowLeftIcon />
        </Button>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="font-heading truncate text-2xl font-semibold tracking-wider uppercase">
            {receivable.code}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>{receivable.customerName ?? "Sem cliente"}</span>
            <FinancialStatusBadge status={receivable.status} mode="receivable" />
          </div>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:flex-nowrap">
          {cancellable && (
            <Button
              variant="outline"
              className="flex-1 sm:flex-none"
              onClick={() =>
                navigate(`/financeiro/contas-a-receber/${receivable.id}/editar`)
              }
            >
              <PencilIcon data-icon="inline-start" />
              Editar
            </Button>
          )}
          {canCancel && receivable.status !== "cancelled" && (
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
            <SummaryItem
              label="Total"
              value={formatCurrency(receivable.totalAmount)}
            />
            <SummaryItem
              label="Recebido"
              value={formatCurrency(receivable.paidAmount)}
            />
            <SummaryItem label="Restante" value={formatCurrency(remaining)} />
            <SummaryItem
              label="Categoria"
              value={receivable.categoryName ?? "—"}
            />
            <SummaryItem
              label="Documento"
              value={
                receivable.documentDate
                  ? formatDate(`${receivable.documentDate}T00:00:00`)
                  : "—"
              }
            />
            <SummaryItem
              label="Competência"
              value={
                receivable.competenceDate
                  ? formatDate(`${receivable.competenceDate}T00:00:00`)
                  : "—"
              }
            />
            <SummaryItem
              label="Descrição"
              value={receivable.description ?? "—"}
            />
            <SummaryItem
              label="Criada em"
              value={formatDateTime(receivable.createdAt)}
            />
          </div>
          {receivable.notes && (
            <p className="text-sm text-muted-foreground">{receivable.notes}</p>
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
                <TableHead>Forma</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead className="text-right">Recebido</TableHead>
                <TableHead className="text-right">Restante</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {receivable.installments.map((installment) => {
                const installmentRemaining =
                  installment.amount - installment.paidAmount

                return (
                  <TableRow key={installment.id}>
                    <TableCell>{installment.number}</TableCell>
                    <TableCell>
                      {formatDate(`${installment.dueDate}T00:00:00`)}
                    </TableCell>
                    <TableCell>
                      {RECEIVABLE_KIND_LABELS[installment.kind]}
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
                        mode="receivable"
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        {installmentRemaining > 0 &&
                          installment.status !== "cancelled" &&
                          (installment.kind === "credit" ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openSettlement(installment)}
                            >
                              Liquidar
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openReceive(installment)}
                            >
                              Receber
                            </Button>
                          ))}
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
          <CardTitle>Histórico de recebimentos</CardTitle>
        </CardHeader>
        <CardContent>
          {receivable.payments.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum recebimento registrado.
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
                {receivable.payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{formatDateTime(payment.receivedAt)}</TableCell>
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

      {receivable.settlements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Liquidações de cartão</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Conta</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {receivable.settlements.map((settlement) => (
                  <TableRow key={settlement.id}>
                    <TableCell>
                      {formatDateTime(settlement.settledAt)}
                    </TableCell>
                    <TableCell>{settlement.accountName}</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(settlement.amount)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <SettlementDialog
        open={receiveOpen}
        onOpenChange={setReceiveOpen}
        mode="receive"
        installment={receivingInstallment}
        accounts={accounts}
        onSaved={reload}
      />

      <CardSettlementDialog
        open={settlementOpen}
        onOpenChange={setSettlementOpen}
        installment={settling}
        accounts={accounts}
        onSaved={reload}
      />

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancelar conta a receber"
        description={`Deseja cancelar a conta ${receivable.code}?`}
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
