import * as React from "react"

import { useNavigate } from "react-router-dom"

import { useCashSession, computeCashSummary } from "@/modules/sales/hooks/use-cash-session"
import { useAccounts } from "@/modules/sales/hooks/use-accounts"
import { useStockLocations } from "@/modules/inventory/hooks/use-stock-locations"
import { formatCurrency, formatDateTime } from "@/lib/format"
import { parseDecimalInput } from "@/lib/parse-decimal"
import { PageHeader } from "@/components/page-header"
import { StatCard } from "@/components/stat-card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CurrencyInput } from "@/components/ui/currency-input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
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
import { toast } from "@/components/ui/toast"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  LockIcon,
  WalletIcon,
} from "lucide-react"

export function CashSessionPage() {
  const navigate = useNavigate()
  const cash = useCashSession()
  const { accounts } = useAccounts()
  const { locations } = useStockLocations()

  const [openDialog, setOpenDialog] = React.useState(false)
  const [movementDialog, setMovementDialog] = React.useState(false)
  const [closeDialog, setCloseDialog] = React.useState(false)
  const [openLocationId, setOpenLocationId] = React.useState<string>("")
  const [openAccountId, setOpenAccountId] = React.useState<string>("")
  const [openAmount, setOpenAmount] = React.useState("")
  const [movementType, setMovementType] = React.useState<"cash_in" | "cash_out">("cash_in")
  const [movementAmount, setMovementAmount] = React.useState("")
  const [movementDescription, setMovementDescription] = React.useState("")
  const [closingAmount, setClosingAmount] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)

  const summary = computeCashSummary(cash.session)

  const handleOpen = async () => {
    setSubmitting(true)
    const result = await cash.open({
      locationId: openLocationId || null,
      accountId: openAccountId || null,
      openingAmount: parseDecimalInput(openAmount),
    })
    setSubmitting(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({ title: "Sucesso", description: "Caixa aberto.", type: "success" })
    setOpenDialog(false)
    setOpenAmount("")
  }

  const handleMovement = async () => {
    if (!cash.session) {
      return
    }

    setSubmitting(true)
    const result = await cash.registerMovement({
      sessionId: cash.session.id,
      type: movementType,
      amount: parseDecimalInput(movementAmount),
      description: movementDescription || null,
    })
    setSubmitting(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({ title: "Sucesso", description: "Movimentação registrada.", type: "success" })
    setMovementDialog(false)
    setMovementAmount("")
    setMovementDescription("")
  }

  const handleClose = async () => {
    if (!cash.session) {
      return
    }

    setSubmitting(true)
    const result = await cash.close({
      sessionId: cash.session.id,
      closingAmount: parseDecimalInput(closingAmount),
      expectedAmount: summary.expected,
      notes: null,
      accountId: cash.session.accountId,
    })
    setSubmitting(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: `Caixa fechado. Diferença: ${formatCurrency(result.data.difference)}.`,
      type: "success",
    })
    setCloseDialog(false)
    setClosingAmount("")
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Caixa"
        description="Abertura, movimentações e fechamento de caixa."
        actions={
          <>
            <Button variant="secondary" onClick={() => navigate("/vendas")}>
              Vendas
            </Button>
            {!cash.session && (
              <Button onClick={() => setOpenDialog(true)}>
                <WalletIcon data-icon="inline-start" />
                Abrir caixa
              </Button>
            )}
          </>
        }
      />

      {cash.loading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : cash.error ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar caixa</AlertTitle>
          <AlertDescription>{cash.error}</AlertDescription>
        </Alert>
      ) : cash.session ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="Abertura"
              value={formatCurrency(cash.session.openingAmount)}
              tone="info"
              icon={WalletIcon}
            />
            <StatCard
              label="Suprimentos"
              value={formatCurrency(summary.cashIn)}
              tone="success"
              icon={ArrowDownIcon}
            />
            <StatCard
              label="Sangrias"
              value={formatCurrency(summary.cashOut)}
              tone="warning"
              icon={ArrowUpIcon}
            />
            <StatCard
              label="Esperado"
              value={formatCurrency(summary.expected)}
              tone="primary"
              icon={WalletIcon}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Sessão {cash.session.code}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="success">Aberta</Badge>
                <span className="text-sm text-muted-foreground">
                  Desde {formatDateTime(cash.session.openedAt)}
                </span>
                {cash.session.locationName && (
                  <span className="text-sm text-muted-foreground">
                    · {cash.session.locationName}
                  </span>
                )}
              </div>

              <div className="mt-4">
                <p className="mb-2 text-sm font-medium">Resumo por forma de pagamento</p>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Forma</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.salesByMethod.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={2} className="text-muted-foreground">
                          Nenhuma venda registrada.
                        </TableCell>
                      </TableRow>
                    ) : (
                      summary.salesByMethod.map((item) => (
                        <TableRow key={item.name}>
                          <TableCell>{item.name}</TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(item.amount)}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => {
                  setMovementType("cash_in")
                  setMovementDialog(true)
                }}>
                  <ArrowDownIcon data-icon="inline-start" />
                  Suprimento
                </Button>
                <Button variant="outline" onClick={() => {
                  setMovementType("cash_out")
                  setMovementDialog(true)
                }}>
                  <ArrowUpIcon data-icon="inline-start" />
                  Sangria
                </Button>
                <Button variant="destructive" onClick={() => setCloseDialog(true)}>
                  <LockIcon data-icon="inline-start" />
                  Fechar caixa
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent>
            <p className="py-8 text-center text-sm text-muted-foreground">
              Nenhum caixa aberto. Clique em "Abrir caixa" para iniciar.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Histórico de sessões</CardTitle>
        </CardHeader>
        <CardContent>
          {cash.history.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma sessão registrada.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Abertura</TableHead>
                  <TableHead>Fechamento</TableHead>
                  <TableHead>Diferença</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cash.history.map((session) => (
                  <TableRow key={session.id}>
                    <TableCell className="font-medium">{session.code}</TableCell>
                    <TableCell>{formatDateTime(session.openedAt)}</TableCell>
                    <TableCell>
                      {session.closedAt ? formatDateTime(session.closedAt) : "—"}
                    </TableCell>
                    <TableCell>{formatCurrency(session.difference)}</TableCell>
                    <TableCell>
                      {session.status === "open" ? (
                        <Badge variant="success">Aberta</Badge>
                      ) : (
                        <Badge variant="secondary">Fechada</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Abrir caixa</DialogTitle>
            <DialogDescription>
              Informe o local, a conta financeira e o valor de abertura.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Field>
              <FieldLabel>Local</FieldLabel>
              <Select
                items={Object.fromEntries(locations.map((l) => [l.id, l.name]))}
                value={openLocationId}
                onValueChange={(value) => setOpenLocationId(value ?? "")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {locations.map((location) => (
                      <SelectItem key={location.id} value={location.id}>
                        {location.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Conta financeira</FieldLabel>
              <Select
                items={Object.fromEntries(accounts.map((a) => [a.id, a.name]))}
                value={openAccountId}
                onValueChange={(value) => setOpenAccountId(value ?? "")}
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
              <FieldLabel>Valor de abertura</FieldLabel>
              <CurrencyInput value={openAmount} onValueChange={setOpenAmount} />
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenDialog(false)}>
              Cancelar
            </Button>
            <Button disabled={submitting} onClick={() => void handleOpen()}>
              {submitting ? "Abrindo…" : "Abrir"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={movementDialog} onOpenChange={setMovementDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {movementType === "cash_in" ? "Suprimento" : "Sangria"}
            </DialogTitle>
            <DialogDescription>
              Registre uma entrada ou saída de dinheiro no caixa.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Field>
              <FieldLabel>Valor</FieldLabel>
              <CurrencyInput
                value={movementAmount}
                onValueChange={setMovementAmount}
              />
            </Field>
            <Field>
              <FieldLabel>Descrição</FieldLabel>
              <Input
                value={movementDescription}
                onChange={(event) => setMovementDescription(event.target.value)}
                placeholder="Descrição opcional"
              />
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMovementDialog(false)}>
              Cancelar
            </Button>
            <Button
              disabled={submitting || parseDecimalInput(movementAmount) <= 0}
              onClick={() => void handleMovement()}
            >
              {submitting ? "Salvando…" : "Salvar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={closeDialog} onOpenChange={setCloseDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Fechar caixa</DialogTitle>
            <DialogDescription>
              Informe o valor conferido no caixa. O esperado é{" "}
              {formatCurrency(summary.expected)}.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Field>
              <FieldLabel>Valor conferido</FieldLabel>
              <CurrencyInput
                value={closingAmount}
                onValueChange={setClosingAmount}
              />
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCloseDialog(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              disabled={submitting}
              onClick={() => void handleClose()}
            >
              {submitting ? "Fechando…" : "Fechar caixa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
