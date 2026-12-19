import * as React from "react"

import { parseDecimalInputStrict } from "@/lib/parse-decimal"
import { TransferBetweenAccountsUseCase } from "@/modules/finance/use-cases/transfer-between-accounts"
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

type TransferDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  accounts: FinancialAccount[]
  onSaved: () => void
}

export function TransferDialog({
  open,
  onOpenChange,
  accounts,
  onSaved,
}: TransferDialogProps) {
  const useCase = React.useMemo(() => new TransferBetweenAccountsUseCase(), [])

  const [fromAccountId, setFromAccountId] = React.useState<string | null>(null)
  const [toAccountId, setToAccountId] = React.useState<string | null>(null)
  const [amount, setAmount] = React.useState("")
  const [settledAt, setSettledAt] = React.useState(nowLocalDateTime())
  const [description, setDescription] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (open) {
      setFromAccountId(accounts[0]?.id ?? null)
      setToAccountId(accounts[1]?.id ?? null)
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

    if (!fromAccountId || !toAccountId) {
      setFormError("Informe as contas de origem e destino.")
      return
    }

    setSubmitting(true)
    setFormError(null)

    const result = await useCase.execute({
      fromAccountId,
      toAccountId,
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
          <DialogTitle>Transferência entre contas</DialogTitle>
          <DialogDescription>
            Movimenta um valor de uma conta para outra sem afetar o saldo total.
          </DialogDescription>
        </DialogHeader>

        <FieldGroup>
          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <Field>
              <FieldLabel>Conta de origem</FieldLabel>
              <Select
                items={Object.fromEntries(
                  accounts.map((account) => [account.id, account.name]),
                )}
                value={fromAccountId ?? undefined}
                onValueChange={(value) => setFromAccountId(value ?? null)}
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
              <FieldLabel>Conta de destino</FieldLabel>
              <Select
                items={Object.fromEntries(
                  accounts.map((account) => [account.id, account.name]),
                )}
                value={toAccountId ?? undefined}
                onValueChange={(value) => setToAccountId(value ?? null)}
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
          </div>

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
              placeholder="Descrição da transferência"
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
            {submitting ? "Aguarde…" : "Transferir"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
