import * as React from "react"

import { parseDecimalInputStrict } from "@/lib/parse-decimal"
import { RegisterFinancialTransactionUseCase } from "@/modules/finance/use-cases/register-financial-transaction"
import { DIRECTION_LABELS } from "@/modules/finance/lib/financial-labels"
import type { FinancialAccount } from "@/modules/finance/schemas/financial-account"
import type { FinancialCategory } from "@/modules/finance/schemas/financial-category"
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

type ManualTransactionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  accounts: FinancialAccount[]
  categories: FinancialCategory[]
  onSaved: () => void
}

export function ManualTransactionDialog({
  open,
  onOpenChange,
  accounts,
  categories,
  onSaved,
}: ManualTransactionDialogProps) {
  const useCase = React.useMemo(
    () => new RegisterFinancialTransactionUseCase(),
    [],
  )

  const [accountId, setAccountId] = React.useState<string | null>(null)
  const [direction, setDirection] = React.useState<"in" | "out">("in")
  const [amount, setAmount] = React.useState("")
  const [categoryId, setCategoryId] = React.useState<string | null>(null)
  const [settledAt, setSettledAt] = React.useState(nowLocalDateTime())
  const [description, setDescription] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (open) {
      setAccountId(accounts[0]?.id ?? null)
      setDirection("in")
      setAmount("")
      setCategoryId(null)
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
      direction,
      amount: amountNumber,
      settledAt,
      categoryId,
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
          <DialogTitle>Nova movimentação</DialogTitle>
          <DialogDescription>
            Registre uma entrada ou saída manual no fluxo de caixa.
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
              <FieldLabel>Direção</FieldLabel>
              <Select
                items={DIRECTION_LABELS}
                value={direction}
                onValueChange={(value) =>
                  setDirection((value ?? "in") as "in" | "out")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="in">Entrada</SelectItem>
                    <SelectItem value="out">Saída</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel>Valor</FieldLabel>
              <CurrencyInput value={amount} onValueChange={setAmount} />
            </Field>
          </div>

          <Field>
            <FieldLabel>Categoria</FieldLabel>
            <Select
              items={Object.fromEntries(
                categories.map((category) => [category.id, category.name]),
              )}
              value={categoryId ?? undefined}
              onValueChange={(value) => setCategoryId(value ?? null)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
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
              placeholder="Descrição da movimentação"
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
