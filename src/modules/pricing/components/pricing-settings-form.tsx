import * as React from "react"

import { formatDecimalInput, parseDecimalInputStrict } from "@/lib/parse-decimal"
import { usePricingSettings } from "@/modules/pricing/hooks/use-pricing-settings"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { DecimalInput } from "@/components/ui/decimal-input"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"

export function PricingSettingsForm() {
  const { settings, loading, saving, save } = usePricingSettings()

  const [minMarginPercent, setMinMarginPercent] = React.useState("")
  const [fieldError, setFieldError] = React.useState<string | null>(null)
  const [formError, setFormError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (settings) {
      setMinMarginPercent(formatDecimalInput(settings.minMarginPercent))
    }
  }, [settings])

  const handleSubmit = async () => {
    setFieldError(null)
    setFormError(null)

    const parsed = parseDecimalInputStrict(minMarginPercent)

    if (parsed === null || parsed < 0 || parsed >= 100) {
      setFieldError("Informe uma margem entre 0 e 100.")
      return
    }

    const result = await save({ minMarginPercent: parsed })

    if (result.error) {
      setFormError(result.message)
      return
    }

    toast.add({
      title: "Sucesso",
      description: "Configuração salva.",
      type: "success",
    })
  }

  if (loading) {
    return <Skeleton className="h-40 w-full" />
  }

  return (
    <Card tone="primary" className="max-w-2xl">
      <CardHeader>
        <CardTitle>Parâmetros de precificação</CardTitle>
        <CardDescription>
          Defina a margem mínima global usada no cálculo do preço mínimo.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <Field data-invalid={Boolean(fieldError)} className="max-w-xs">
          <FieldLabel>Margem mínima (%)</FieldLabel>
          <DecimalInput
            value={minMarginPercent}
            onValueChange={setMinMarginPercent}
            placeholder="0"
            maxDecimals={3}
            aria-invalid={Boolean(fieldError)}
          />
          <FieldDescription>
            O preço mínimo é calculado cobrindo custo, imposto e esta margem.
          </FieldDescription>
          <FieldError>{fieldError}</FieldError>
        </Field>

        {formError && (
          <Alert variant="destructive">
            <AlertTitle>Erro</AlertTitle>
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        <div className="flex justify-end">
          <Button disabled={saving} onClick={() => void handleSubmit()}>
            {saving ? "Salvando…" : "Salvar"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
