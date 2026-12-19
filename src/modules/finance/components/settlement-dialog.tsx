import * as React from "react"

import { formatCurrency } from "@/lib/format"
import { calculateCharges } from "@/lib/money"
import {
  formatCurrencyInput,
  parseDecimalInputStrict,
} from "@/lib/parse-decimal"
import { daysOverdue } from "@/modules/finance/lib/financial-status"
import { useCompanyCharges } from "@/modules/finance/hooks/use-company-charges"
import { SettlePayableUseCase } from "@/modules/finance/use-cases/settle-payable"
import { SettleReceivableUseCase } from "@/modules/finance/use-cases/settle-receivable"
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

export type SettlementInstallment = {
  id: string
  dueDate: string
  amount: number
  paidAmount: number
}

type SettlementDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: "pay" | "receive"
  installment: SettlementInstallment | null
  accounts: FinancialAccount[]
  onSaved: () => void
}

export function SettlementDialog({
  open,
  onOpenChange,
  mode,
  installment,
  accounts,
  onSaved,
}: SettlementDialogProps) {
  const charges = useCompanyCharges()
  const settlePayableUseCase = React.useMemo(() => new SettlePayableUseCase(), [])
  const settleReceivableUseCase = React.useMemo(
    () => new SettleReceivableUseCase(),
    [],
  )

  const [accountId, setAccountId] = React.useState<string | null>(null)
  const [amount, setAmount] = React.useState("")
  const [interest, setInterest] = React.useState("")
  const [fine, setFine] = React.useState("")
  const [discount, setDiscount] = React.useState("")
  const [notes, setNotes] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (open && installment) {
      const remaining = installment.amount - installment.paidAmount
      const suggested = calculateCharges({
        amount: remaining,
        overdueDays: daysOverdue(installment.dueDate),
        interestPercentMonth: charges.interestPercentMonth,
        finePercent: charges.finePercent,
        graceDays: charges.graceDays,
      })

      setAmount(formatCurrencyInput(remaining))
      setInterest(formatCurrencyInput(suggested.interest))
      setFine(formatCurrencyInput(suggested.fine))
      setDiscount("")
      setNotes("")
      setAccountId(accounts[0]?.id ?? null)
      setFormError(null)
    }
  }, [open, installment, charges, accounts])

  const remaining = installment ? installment.amount - installment.paidAmount : 0
  const overdueDays = installment ? daysOverdue(installment.dueDate) : 0

  const handleSubmit = async () => {
    if (!installment) {
      return
    }

    const amountNumber = parseDecimalInputStrict(amount)

    if (amountNumber === null || amountNumber <= 0) {
      setFormError("Informe um valor válido.")
      return
    }

    const interestNumber = parseDecimalInputStrict(interest) ?? 0
    const fineNumber = parseDecimalInputStrict(fine) ?? 0
    const discountNumber = parseDecimalInputStrict(discount) ?? 0

    setSubmitting(true)
    setFormError(null)

    const input = {
      installmentId: installment.id,
      accountId,
      amount: amountNumber,
      interestAmount: interestNumber,
      fineAmount: fineNumber,
      discountAmount: discountNumber,
      notes: notes.trim() || null,
    }

    const result =
      mode === "pay"
        ? await settlePayableUseCase.execute(input)
        : await settleReceivableUseCase.execute(input)

    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return
    }

    onSaved()
    onOpenChange(false)
  }

  const isPay = mode === "pay"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isPay ? "Registrar pagamento" : "Registrar recebimento"}
          </DialogTitle>
          <DialogDescription>
            {isPay
              ? "Informe a conta, o valor e os encargos do pagamento."
              : "Informe a conta, o valor e os encargos do recebimento."}
          </DialogDescription>
        </DialogHeader>

        <FieldGroup>
          <Field>
            <FieldLabel>Conta</FieldLabel>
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

          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <Field>
              <FieldLabel>Valor</FieldLabel>
              <CurrencyInput value={amount} onValueChange={setAmount} />
            </Field>
            <Field>
              <FieldLabel>Desconto</FieldLabel>
              <CurrencyInput value={discount} onValueChange={setDiscount} />
            </Field>
            <Field>
              <FieldLabel>Juros</FieldLabel>
              <CurrencyInput value={interest} onValueChange={setInterest} />
            </Field>
            <Field>
              <FieldLabel>Multa</FieldLabel>
              <CurrencyInput value={fine} onValueChange={setFine} />
            </Field>
          </div>

          <Field>
            <FieldLabel>Observações</FieldLabel>
            <Textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Observações do pagamento"
            />
          </Field>

          <div className="rounded-none bg-secondary/40 px-4 py-3 text-sm text-muted-foreground">
            Restante: {formatCurrency(remaining)}
            {overdueDays > 0 && <> · {overdueDays} dia(s) de atraso</>}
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
            {submitting ? "Aguarde…" : isPay ? "Pagar" : "Receber"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
