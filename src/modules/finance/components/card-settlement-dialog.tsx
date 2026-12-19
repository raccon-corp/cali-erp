import * as React from "react"

import { formatCurrency } from "@/lib/format"
import { formatCurrencyInput, parseDecimalInputStrict } from "@/lib/parse-decimal"
import { SettleCardReceivableUseCase } from "@/modules/finance/use-cases/settle-card-receivable"
import type { FinancialAccount } from "@/modules/finance/schemas/financial-account"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { CurrencyInput } from "@/components/ui/currency-input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

export type CardSettlementInstallment = {
  id: string
  amount: number
  netAmount: number
  paidAmount: number
}

type CardSettlementDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  installment: CardSettlementInstallment | null
  accounts: FinancialAccount[]
  onSaved: () => void
}

export function CardSettlementDialog({
  open,
  onOpenChange,
  installment,
  accounts,
  onSaved,
}: CardSettlementDialogProps) {
  const settleUseCase = React.useMemo(
    () => new SettleCardReceivableUseCase(),
    [],
  )

  const [accountId, setAccountId] = React.useState<string | null>(null)
  const [amount, setAmount] = React.useState("")
  const [notes, setNotes] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (open && installment) {
      const netRemaining = installment.netAmount - installment.paidAmount
      const grossRemaining = installment.amount - installment.paidAmount
      const defaultValue = netRemaining > 0 ? netRemaining : grossRemaining

      setAmount(formatCurrencyInput(defaultValue))
      setNotes("")
      setAccountId(accounts[0]?.id ?? null)
      setFormError(null)
    }
  }, [open, installment, accounts])

  const handleSubmit = async () => {
    if (!installment) {
      return
    }

    const amountNumber = parseDecimalInputStrict(amount)

    if (amountNumber === null || amountNumber <= 0) {
      setFormError("Informe um valor válido.")
      return
    }

    if (!accountId) {
      setFormError("Informe a conta de destino.")
      return
    }

    setSubmitting(true)
    setFormError(null)

    const result = await settleUseCase.execute({
      installmentId: installment.id,
      accountId,
      amount: amountNumber,
      notes: notes.trim() || null,
    })

    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return
    }

    onSaved()
    onOpenChange(false)
  }

  const netRemaining = installment
    ? installment.netAmount - installment.paidAmount
    : 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Liquidar recebível de cartão</DialogTitle>
          <DialogDescription>
            Registre o valor efetivamente creditado na conta.
          </DialogDescription>
        </DialogHeader>

        <FieldGroup>
          <Field>
            <FieldLabel>Conta de destino</FieldLabel>
            <Select
              items={Object.fromEntries(
                accounts.map((account) => [account.id, account.name]),
              )}
              value={accountId ?? undefined}
              onValueChange={(value) => setAccountId(value ?? null)}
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
            <FieldLabel>Valor</FieldLabel>
            <CurrencyInput value={amount} onValueChange={setAmount} />
          </Field>

          <Field>
            <FieldLabel>Observações</FieldLabel>
            <Textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Observações da liquidação"
            />
          </Field>

          <div className="rounded-none bg-secondary/40 px-4 py-3 text-sm text-muted-foreground">
            Valor líquido restante: {formatCurrency(netRemaining)}
          </div>

          {formError && (
            <Alert variant="destructive">
              <AlertTitle>Erro</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}
        </FieldGroup>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button disabled={submitting} onClick={() => void handleSubmit()}>
            {submitting ? "Aguarde…" : "Liquidar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
