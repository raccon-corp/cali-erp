import * as React from "react"

import {
  formatDecimalInput,
  parseDecimalInputStrict,
  parseIntegerInputStrict,
} from "@/lib/parse-decimal"
import { CreatePaymentMethodUseCase } from "@/modules/pricing/use-cases/create-payment-method"
import { UpdatePaymentMethodUseCase } from "@/modules/pricing/use-cases/update-payment-method"
import type { PaymentMethod } from "@/modules/pricing/schemas/payment-method"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { DecimalInput } from "@/components/ui/decimal-input"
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
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { IntegerInput } from "@/components/ui/integer-input"
import { Switch } from "@/components/ui/switch"

type PaymentMethodDialogProps = {
  editing: PaymentMethod | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}

export function PaymentMethodDialog({
  editing,
  open,
  onOpenChange,
  onSaved,
}: PaymentMethodDialogProps) {
  const createUseCase = React.useMemo(
    () => new CreatePaymentMethodUseCase(),
    [],
  )
  const updateUseCase = React.useMemo(
    () => new UpdatePaymentMethodUseCase(),
    [],
  )

  const [name, setName] = React.useState("")
  const [feePercent, setFeePercent] = React.useState("")
  const [maxInstallments, setMaxInstallments] = React.useState("1")
  const [isActive, setIsActive] = React.useState(true)
  const [fieldError, setFieldError] = React.useState<string | null>(null)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (!open) {
      return
    }

    setName(editing?.name ?? "")
    setFeePercent(editing ? formatDecimalInput(editing.feePercent) : "")
    setMaxInstallments(editing ? String(editing.maxInstallments) : "1")
    setIsActive(editing?.isActive ?? true)
    setFieldError(null)
    setFormError(null)
  }, [open, editing])

  const handleSubmit = async () => {
    setFieldError(null)
    setFormError(null)

    const parsedFee = parseDecimalInputStrict(feePercent)
    const parsedInstallments = parseIntegerInputStrict(maxInstallments)

    if (parsedFee === null) {
      setFieldError("Informe uma taxa válida.")
      return
    }

    if (parsedInstallments === null || parsedInstallments < 1) {
      setFieldError("Informe um máximo de parcelas válido.")
      return
    }

    const input = {
      name: name.trim(),
      feePercent: parsedFee,
      maxInstallments: parsedInstallments,
      isActive,
    }

    setSubmitting(true)
    const result = editing
      ? await updateUseCase.execute({ ...input, id: editing.id })
      : await createUseCase.execute(input)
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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {editing ? "Editar forma de pagamento" : "Nova forma de pagamento"}
          </DialogTitle>
          <DialogDescription>
            {editing
              ? "Atualize os dados da forma de pagamento."
              : "Cadastre uma forma de pagamento e sua taxa."}
          </DialogDescription>
        </DialogHeader>

        <FieldGroup>
          <Field data-invalid={Boolean(fieldError)}>
            <FieldLabel>Nome</FieldLabel>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex.: Crédito à vista"
              aria-invalid={Boolean(fieldError)}
            />
            <FieldError>{fieldError}</FieldError>
          </Field>

          <Field>
            <FieldLabel>Taxa (%)</FieldLabel>
            <DecimalInput
              value={feePercent}
              onValueChange={setFeePercent}
              placeholder="0"
              maxDecimals={3}
            />
          </Field>

          <Field>
            <FieldLabel>Máximo de parcelas</FieldLabel>
            <IntegerInput
              value={maxInstallments}
              onValueChange={setMaxInstallments}
              placeholder="1"
            />
          </Field>

          <Field orientation="horizontal">
            <FieldLabel>Ativo</FieldLabel>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </Field>
        </FieldGroup>

        {formError && (
          <Alert variant="destructive">
            <AlertTitle>Erro</AlertTitle>
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button disabled={submitting} onClick={() => void handleSubmit()}>
            {submitting ? "Aguarde…" : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
