import * as React from "react"

import { useFinancialAccountForm } from "@/modules/finance/hooks/use-financial-account-form"
import {
  ACCOUNT_KIND_LABELS,
  ACCOUNT_KINDS,
} from "@/modules/finance/lib/financial-labels"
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
import { IntegerInput } from "@/components/ui/integer-input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"

type AccountDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  account: FinancialAccount | null
  onSaved: () => void
}

export function AccountDialog({
  open,
  onOpenChange,
  account,
  onSaved,
}: AccountDialogProps) {
  const form = useFinancialAccountForm(account)

  React.useEffect(() => {
    if (open) {
      form.reset()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, account])

  const handleSubmit = async () => {
    const result = await form.submit()

    if (result.error) {
      return
    }

    onSaved()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {account ? "Editar conta" : "Nova conta"}
          </DialogTitle>
          <DialogDescription>
            Configure a conta financeira para o fluxo de caixa.
          </DialogDescription>
        </DialogHeader>

        <FieldGroup>
          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <Field className="sm:col-span-2">
              <FieldLabel>Nome</FieldLabel>
              <Input
                value={form.name}
                onChange={(event) => form.setName(event.target.value)}
                placeholder="Ex.: Caixa principal"
              />
            </Field>

            <Field>
              <FieldLabel>Tipo</FieldLabel>
              <Select
                items={Object.fromEntries(
                  ACCOUNT_KINDS.map((kind) => [kind, ACCOUNT_KIND_LABELS[kind]]),
                )}
                value={form.kind}
                onValueChange={(value) =>
                  form.setKind((value ?? "other") as typeof form.kind)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {ACCOUNT_KINDS.map((kind) => (
                      <SelectItem key={kind} value={kind}>
                        {ACCOUNT_KIND_LABELS[kind]}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel>Saldo inicial</FieldLabel>
              <CurrencyInput
                value={form.openingBalance}
                onValueChange={form.setOpeningBalance}
              />
            </Field>

            <Field>
              <FieldLabel>Banco</FieldLabel>
              <Input
                value={form.bank}
                onChange={(event) => form.setBank(event.target.value)}
                placeholder="Ex.: Banco do Brasil"
              />
            </Field>

            <Field>
              <FieldLabel>Agência</FieldLabel>
              <Input
                value={form.agency}
                onChange={(event) => form.setAgency(event.target.value)}
                placeholder="0000"
              />
            </Field>

            <Field>
              <FieldLabel>Conta</FieldLabel>
              <Input
                value={form.accountNumber}
                onChange={(event) => form.setAccountNumber(event.target.value)}
                placeholder="00000-0"
              />
            </Field>

            <Field>
              <FieldLabel>Chave Pix</FieldLabel>
              <Input
                value={form.pixKey}
                onChange={(event) => form.setPixKey(event.target.value)}
                placeholder="Pix"
              />
            </Field>

            <Field>
              <FieldLabel>Ordem</FieldLabel>
              <IntegerInput
                value={form.sortOrder}
                onValueChange={form.setSortOrder}
                placeholder="0"
              />
            </Field>
          </div>

          <Field orientation="horizontal">
            <FieldLabel>Ativa</FieldLabel>
            <Switch
              checked={form.isActive}
              onCheckedChange={form.setIsActive}
            />
          </Field>

          {form.formError && (
            <Alert variant="destructive">
              <AlertTitle>Erro</AlertTitle>
              <AlertDescription>{form.formError}</AlertDescription>
            </Alert>
          )}
        </FieldGroup>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button disabled={form.submitting} onClick={() => void handleSubmit()}>
            {form.submitting ? "Salvando…" : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
