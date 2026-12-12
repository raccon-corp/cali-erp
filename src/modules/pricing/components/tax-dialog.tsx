import * as React from "react"

import { formatDecimalInput, parseDecimalInputStrict } from "@/lib/parse-decimal"
import { CreateTaxUseCase } from "@/modules/pricing/use-cases/create-tax"
import { UpdateTaxUseCase } from "@/modules/pricing/use-cases/update-tax"
import type { Tax } from "@/modules/pricing/schemas/tax"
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
import { Switch } from "@/components/ui/switch"

type TaxDialogProps = {
  editing: Tax | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}

export function TaxDialog({
  editing,
  open,
  onOpenChange,
  onSaved,
}: TaxDialogProps) {
  const createTaxUseCase = React.useMemo(() => new CreateTaxUseCase(), [])
  const updateTaxUseCase = React.useMemo(() => new UpdateTaxUseCase(), [])

  const [name, setName] = React.useState("")
  const [kind, setKind] = React.useState("")
  const [rate, setRate] = React.useState("")
  const [isActive, setIsActive] = React.useState(true)
  const [fieldError, setFieldError] = React.useState<string | null>(null)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (!open) {
      return
    }

    setName(editing?.name ?? "")
    setKind(editing?.kind ?? "")
    setRate(editing ? formatDecimalInput(editing.rate) : "")
    setIsActive(editing?.isActive ?? true)
    setFieldError(null)
    setFormError(null)
  }, [open, editing])

  const handleSubmit = async () => {
    setFieldError(null)
    setFormError(null)

    const parsedRate = parseDecimalInputStrict(rate)

    if (parsedRate === null) {
      setFieldError("Informe uma alíquota válida.")
      return
    }

    const input = {
      name: name.trim(),
      kind: kind.trim() || null,
      rate: parsedRate,
      isActive,
    }

    setSubmitting(true)
    const result = editing
      ? await updateTaxUseCase.execute({ ...input, id: editing.id })
      : await createTaxUseCase.execute(input)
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
          <DialogTitle>{editing ? "Editar imposto" : "Novo imposto"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "Atualize os dados do imposto."
              : "Cadastre um imposto ou taxa percentual."}
          </DialogDescription>
        </DialogHeader>

        <FieldGroup>
          <Field data-invalid={Boolean(fieldError)}>
            <FieldLabel>Nome</FieldLabel>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex.: ICMS, PIS, COFINS"
              aria-invalid={Boolean(fieldError)}
            />
            <FieldError>{fieldError}</FieldError>
          </Field>

          <Field>
            <FieldLabel>Tipo</FieldLabel>
            <Input
              value={kind}
              onChange={(event) => setKind(event.target.value)}
              placeholder="Ex.: estadual, federal"
            />
          </Field>

          <Field>
            <FieldLabel>Alíquota (%)</FieldLabel>
            <DecimalInput
              value={rate}
              onValueChange={setRate}
              placeholder="0"
              maxDecimals={3}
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
