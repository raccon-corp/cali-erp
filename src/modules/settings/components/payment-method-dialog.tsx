import * as React from "react"

import {
  formatDecimalInput,
  parseDecimalInputStrict,
  parseIntegerInputStrict,
} from "@/lib/parse-decimal"
import { CreatePaymentMethodUseCase } from "@/modules/settings/use-cases/create-payment-method"
import { UpdatePaymentMethodUseCase } from "@/modules/settings/use-cases/update-payment-method"
import { PAYMENT_METHOD_KIND_OPTIONS } from "@/modules/settings/lib/payment-method-kind"
import type {
  PaymentMethod,
  PaymentMethodFeeTierInput,
} from "@/modules/settings/schemas/payment-method"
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { PlusIcon, TrashIcon } from "lucide-react"

type FeeTierDraft = {
  minInstallments: string
  maxInstallments: string
  feePercent: string
}

const EMPTY_TIER: FeeTierDraft = {
  minInstallments: "",
  maxInstallments: "",
  feePercent: "",
}

const KIND_ITEMS = PAYMENT_METHOD_KIND_OPTIONS.reduce<Record<string, string>>(
  (acc, option) => {
    acc[option.value] = option.label
    return acc
  },
  {},
)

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
  const [kind, setKind] = React.useState<PaymentMethod["kind"]>("other")
  const [feePercent, setFeePercent] = React.useState("")
  const [maxInstallments, setMaxInstallments] = React.useState("1")
  const [sortOrder, setSortOrder] = React.useState("0")
  const [isActive, setIsActive] = React.useState(true)
  const [feeTiers, setFeeTiers] = React.useState<FeeTierDraft[]>([])
  const [fieldError, setFieldError] = React.useState<string | null>(null)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (!open) {
      return
    }

    setName(editing?.name ?? "")
    setKind(editing?.kind ?? "other")
    setFeePercent(editing ? formatDecimalInput(editing.feePercent) : "")
    setMaxInstallments(editing ? String(editing.maxInstallments) : "1")
    setSortOrder(editing ? String(editing.sortOrder) : "0")
    setIsActive(editing?.isActive ?? true)
    setFeeTiers(
      editing
        ? editing.feeTiers.map((tier) => ({
            minInstallments: String(tier.minInstallments),
            maxInstallments:
              tier.maxInstallments === null ? "" : String(tier.maxInstallments),
            feePercent: formatDecimalInput(tier.feePercent),
          }))
        : [],
    )
    setFieldError(null)
    setFormError(null)
  }, [open, editing])

  const updateTier = (
    index: number,
    key: keyof FeeTierDraft,
    value: string,
  ) => {
    setFeeTiers((prev) =>
      prev.map((tier, tierIndex) =>
        tierIndex === index ? { ...tier, [key]: value } : tier,
      ),
    )
  }

  const handleSubmit = async () => {
    setFieldError(null)
    setFormError(null)

    const parsedFee = parseDecimalInputStrict(feePercent)
    const parsedInstallments = parseIntegerInputStrict(maxInstallments)
    const parsedSortOrder = parseIntegerInputStrict(sortOrder)

    if (parsedFee === null || parsedFee < 0 || parsedFee >= 100) {
      setFieldError("Informe uma taxa válida.")
      return
    }

    if (parsedInstallments === null || parsedInstallments < 1) {
      setFieldError("Informe um máximo de parcelas válido.")
      return
    }

    if (parsedSortOrder === null || parsedSortOrder < 0) {
      setFieldError("Informe uma ordem válida.")
      return
    }

    const tiers: PaymentMethodFeeTierInput[] = []

    for (const tier of feeTiers) {
      const min = parseIntegerInputStrict(tier.minInstallments)
      const max =
        tier.maxInstallments.trim() === ""
          ? null
          : parseIntegerInputStrict(tier.maxInstallments)
      const fee = parseDecimalInputStrict(tier.feePercent)

      if (min === null || min < 1) {
        setFieldError("Informe a parcela inicial de cada faixa.")
        return
      }

      if (max !== null && (max < 1 || max < min)) {
        setFieldError("A parcela final deve ser maior ou igual à inicial.")
        return
      }

      if (fee === null || fee < 0 || fee >= 100) {
        setFieldError("Informe uma taxa válida para cada faixa.")
        return
      }

      tiers.push({
        minInstallments: min,
        maxInstallments: max,
        feePercent: fee,
      })
    }

    const input = {
      name: name.trim(),
      kind,
      feePercent: parsedFee,
      maxInstallments: parsedInstallments,
      isActive,
      sortOrder: parsedSortOrder,
      feeTiers: tiers,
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
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {editing ? "Editar forma de pagamento" : "Nova forma de pagamento"}
          </DialogTitle>
          <DialogDescription>
            {editing
              ? "Atualize os dados da forma de pagamento."
              : "Cadastre uma forma de pagamento, sua taxa e faixas por parcela."}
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
          </Field>

          <Field>
            <FieldLabel>Tipo</FieldLabel>
            <Select
              items={KIND_ITEMS}
              value={kind}
              onValueChange={(value) =>
                setKind((value as PaymentMethod["kind"]) ?? "other")
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {PAYMENT_METHOD_KIND_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
              <FieldLabel>Máx. parcelas</FieldLabel>
              <IntegerInput
                value={maxInstallments}
                onValueChange={setMaxInstallments}
                placeholder="1"
              />
            </Field>
            <Field>
              <FieldLabel>Ordem</FieldLabel>
              <IntegerInput
                value={sortOrder}
                onValueChange={setSortOrder}
                placeholder="0"
              />
            </Field>
          </div>

          <Field orientation="horizontal">
            <FieldLabel>Ativo</FieldLabel>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </Field>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <FieldLabel>Faixas de taxa por parcela</FieldLabel>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFeeTiers((prev) => [...prev, { ...EMPTY_TIER }])}
              >
                <PlusIcon data-icon="inline-start" />
                Adicionar faixa
              </Button>
            </div>

            {feeTiers.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Sem faixas: a taxa geral é aplicada em qualquer número de
                parcelas.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {feeTiers.map((tier, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-[1fr_1fr_1fr_auto] items-end gap-2"
                  >
                    <Field>
                      <FieldLabel>De parcela</FieldLabel>
                      <IntegerInput
                        value={tier.minInstallments}
                        onValueChange={(value) =>
                          updateTier(index, "minInstallments", value)
                        }
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Até (vazio = ∞)</FieldLabel>
                      <IntegerInput
                        value={tier.maxInstallments}
                        onValueChange={(value) =>
                          updateTier(index, "maxInstallments", value)
                        }
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Taxa (%)</FieldLabel>
                      <DecimalInput
                        value={tier.feePercent}
                        onValueChange={(value) =>
                          updateTier(index, "feePercent", value)
                        }
                        maxDecimals={3}
                      />
                    </Field>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Remover faixa"
                      onClick={() =>
                        setFeeTiers((prev) =>
                          prev.filter((_, tierIndex) => tierIndex !== index),
                        )
                      }
                    >
                      <TrashIcon />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {fieldError && <FieldError>{fieldError}</FieldError>}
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
