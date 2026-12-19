import * as React from "react"

import { parseDecimalInputStrict } from "@/lib/parse-decimal"
import { RegisterWithdrawalUseCase } from "@/modules/finance/use-cases/register-withdrawal"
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
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

function nowLocalDateTime(): string {
  const date = new Date()
  const pad = (value: number) => String(value).padStart(2, "0")

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

type WithdrawalDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  accounts: FinancialAccount[]
  onSaved: () => void
}

export function WithdrawalDialog({
  open,
  onOpenChange,
  accounts,
  onSaved,
}: WithdrawalDialogProps) {
  const useCase = React.useMemo(() => new RegisterWithdrawalUseCase(), [])

  const [accountId, setAccountId] = React.useState<string | null>(null)
  const [amount, setAmount] = React.useState("")
  const [settledAt, setSettledAt] = React.useState(nowLocalDateTime())
  const [description, setDescription] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (open) {
      setAccountId(accounts[0]?.id ?? null)
      setAmount("")
      setSettledAt(nowLocalDateTime())
      setDescription("")
      setFormError(null)
    }
  }, [open, accounts])

  const handleSubmit = async () => {
    const amountNumber = parseDecimalInputStrict(amount)

    if (amountNumber === null || amountNumber <= 0) {
      setFormError("Informe um valor válido.")
      return
    }

    if (!accountId) {
      setFormError("Informe a conta.")
      return
    }

    setSubmitting(true)
    setFormError(null)

    const result = await useCase.execute({
      accountId,
      amount: amountNumber,
      settledAt,
      description: description.trim() || null,
    })

    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return
    }

    onSaved()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Retirada</DialogTitle>
          <DialogDescription>
            Registre uma saída de recursos do caixa (ex.: retirada do sócio).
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

          <Field>
            <FieldLabel>Valor</FieldLabel>
            <CurrencyInput value={amount} onValueChange={setAmount} />
          </Field>

          <Field>
            <FieldLabel>Data e hora</FieldLabel>
            <Input
              type="datetime-local"
              value={settledAt}
              onChange={(event) => setSettledAt(event.target.value)}
            />
          </Field>

          <Field>
            <FieldLabel>Descrição</FieldLabel>
            <Textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Descrição da retirada"
            />
          </Field>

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
            {submitting ? "Aguarde…" : "Registrar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
