import * as React from "react"

import { formatCurrency, formatPercent } from "@/lib/format"
import {
  formatCurrencyInput,
  formatDecimalInput,
  parseDecimalInputStrict,
} from "@/lib/parse-decimal"
import { calculatePricing } from "@/modules/pricing/lib/pricing-calculator"
import { SaveVariantPricingUseCase } from "@/modules/pricing/use-cases/save-variant-pricing"
import type { Tax } from "@/modules/pricing/schemas/tax"
import type {
  PricingMode,
  VariantPricing,
} from "@/modules/pricing/schemas/variant-pricing"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { CurrencyInput } from "@/components/ui/currency-input"
import { DecimalInput } from "@/components/ui/decimal-input"
import {
  Field,
  FieldDescription,
  FieldError,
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
import { toast } from "@/components/ui/toast"

const NO_TAX = "__none__"

type PricingFormProps = {
  variant: VariantPricing
  taxes: Tax[]
  minMarginPercent: number
  onSaved: () => void
}

function variantAttributes(variant: VariantPricing): string {
  return [variant.attributes].filter(Boolean).join(" · ") || "—"
}

export function PricingForm({
  variant,
  taxes,
  minMarginPercent,
  onSaved,
}: PricingFormProps) {
  const saveUseCase = React.useMemo(() => new SaveVariantPricingUseCase(), [])

  const [taxId, setTaxId] = React.useState<string | null>(variant.taxId)
  const [mode, setMode] = React.useState<PricingMode>(variant.pricingMode)
  const [marginPercent, setMarginPercent] = React.useState(
    formatDecimalInput(variant.desiredMarginPercent),
  )
  const [markupPercent, setMarkupPercent] = React.useState(
    formatDecimalInput(variant.markupPercent),
  )
  const [salePrice, setSalePrice] = React.useState(
    formatCurrencyInput(variant.salePrice),
  )
  const [minPrice, setMinPrice] = React.useState(
    formatCurrencyInput(variant.minPrice),
  )
  const [fieldError, setFieldError] = React.useState<string | null>(null)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  React.useEffect(() => {
    setTaxId(variant.taxId)
    setMode(variant.pricingMode)
    setMarginPercent(formatDecimalInput(variant.desiredMarginPercent))
    setMarkupPercent(formatDecimalInput(variant.markupPercent))
    setSalePrice(formatCurrencyInput(variant.salePrice))
    setMinPrice(formatCurrencyInput(variant.minPrice))
    setFieldError(null)
    setFormError(null)
  }, [variant])

  const taxItems: Record<string, string> = {
    [NO_TAX]: "Sem imposto",
  }

  for (const tax of taxes) {
    taxItems[tax.id] = `${tax.name} (${tax.rate}%)`
  }

  const taxRate = taxes.find((tax) => tax.id === taxId)?.rate ?? 0

  const parsedMargin = parseDecimalInputStrict(marginPercent) ?? 0
  const parsedMarkup = parseDecimalInputStrict(markupPercent) ?? 0

  const pricing = React.useMemo(
    () =>
      calculatePricing({
        purchaseCost: variant.purchaseCost,
        additionalCost: variant.additionalCost,
        taxPercent: taxRate,
        minMarginPercent,
        marginPercent: parsedMargin,
        markupPercent: parsedMarkup,
        mode,
      }),
    [
      variant.purchaseCost,
      variant.additionalCost,
      taxRate,
      minMarginPercent,
      parsedMargin,
      parsedMarkup,
      mode,
    ],
  )

  const suggested = pricing.suggestedPrice
  const floor = pricing.minPrice

  const parsedSale = parseDecimalInputStrict(salePrice) ?? 0
  const practicedContribution =
    parsedSale > 0
      ? ((parsedSale - pricing.cost - (parsedSale * taxRate) / 100) / parsedSale) *
        100
      : 0

  const handleUseSuggested = () => {
    setSalePrice(formatCurrencyInput(suggested))
  }

  const handleSubmit = async () => {
    setFieldError(null)
    setFormError(null)

    const sale = parseDecimalInputStrict(salePrice)
    const min = minPrice.trim()
      ? parseDecimalInputStrict(minPrice)
      : undefined

    if (sale === null || (min === null && minPrice.trim())) {
      setFieldError("Informe valores numéricos válidos.")
      return
    }

    const input = {
      variantId: variant.variantId,
      taxId,
      pricingMode: mode,
      marginPercent: mode === "margin" ? parsedMargin : undefined,
      markupPercent: mode === "markup" ? parsedMarkup : undefined,
      salePrice: sale ?? 0,
      minPrice: min ?? undefined,
    }

    setSubmitting(true)
    const result = await saveUseCase.execute(input)
    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return
    }

    toast.add({
      title: "Sucesso",
      description: "Preço salvo.",
      type: "success",
    })
    onSaved()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
        <Field>
          <FieldLabel>Custo de compra</FieldLabel>
          <div className="flex h-10 items-center text-sm text-muted-foreground">
            {formatCurrency(variant.purchaseCost)}
          </div>
        </Field>

        <Field>
          <FieldLabel>Custo adicional</FieldLabel>
          <div className="flex h-10 items-center text-sm text-muted-foreground">
            {formatCurrency(variant.additionalCost)}
          </div>
        </Field>

        <Field>
          <FieldLabel>Imposto</FieldLabel>
          <Select
            items={taxItems}
            value={taxId ?? NO_TAX}
            onValueChange={(value) =>
              setTaxId(value && value !== NO_TAX ? value : null)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={NO_TAX}>Sem imposto</SelectItem>
                {taxes.map((tax) => (
                  <SelectItem key={tax.id} value={tax.id}>
                    {tax.name} ({tax.rate}%)
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>Modo de cálculo</FieldLabel>
          <Select
            items={{ margin: "Margem", markup: "Markup" }}
            value={mode}
            onValueChange={(value) =>
              setMode((value ?? "margin") as PricingMode)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="margin">Margem</SelectItem>
                <SelectItem value="markup">Markup</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        {mode === "margin" ? (
          <Field data-invalid={Boolean(fieldError)}>
            <FieldLabel>Margem desejada (%)</FieldLabel>
            <DecimalInput
              value={marginPercent}
              onValueChange={setMarginPercent}
              placeholder="0"
              maxDecimals={3}
              aria-invalid={Boolean(fieldError)}
            />
            <FieldDescription>
              Margem mínima configurada: {formatPercent(minMarginPercent)}.
            </FieldDescription>
          </Field>
        ) : (
          <Field data-invalid={Boolean(fieldError)}>
            <FieldLabel>Markup desejado (%)</FieldLabel>
            <DecimalInput
              value={markupPercent}
              onValueChange={setMarkupPercent}
              placeholder="0"
              maxDecimals={3}
              aria-invalid={Boolean(fieldError)}
            />
          </Field>
        )}

        <Field>
          <FieldLabel>Preço sugerido</FieldLabel>
          <div className="flex h-10 items-center text-lg font-semibold text-primary">
            {formatCurrency(suggested)}
          </div>
          <FieldDescription>
            Margem: {formatPercent(pricing.marginPercent)} · Markup:{" "}
            {formatPercent(pricing.markupPercent)} · {variantAttributes(variant)}
          </FieldDescription>
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
        <Field>
          <FieldLabel>Preço de venda</FieldLabel>
          <div className="flex flex-col gap-2 sm:flex-row">
            <CurrencyInput
              value={salePrice}
              onValueChange={setSalePrice}
              placeholder="0,00"
              aria-invalid={Boolean(fieldError)}
            />
            <Button
              size="xs"
              variant="outline"
              onClick={handleUseSuggested}
              disabled={suggested <= 0}
            >
              Usar sugerido
            </Button>
          </div>
          <FieldDescription>
            Margem praticada: {formatPercent(practicedContribution)}.
          </FieldDescription>
        </Field>

        <Field>
          <FieldLabel>Preço mínimo</FieldLabel>
          <CurrencyInput
            value={minPrice}
            onValueChange={setMinPrice}
            placeholder={formatCurrencyInput(floor)}
            aria-invalid={Boolean(fieldError)}
          />
          <FieldDescription>Piso calculado: {formatCurrency(floor)}.</FieldDescription>
          <FieldError>{fieldError}</FieldError>
        </Field>
      </div>

      {formError && (
        <Alert variant="destructive">
          <AlertTitle>Erro</AlertTitle>
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end gap-2">
        <Button
          className="w-full sm:w-auto"
          disabled={submitting}
          onClick={() => void handleSubmit()}
        >
          {submitting ? "Salvando…" : "Salvar preço"}
        </Button>
      </div>
    </div>
  )
}
