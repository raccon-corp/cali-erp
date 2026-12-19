import * as React from "react"

import { useCompanySettings } from "@/modules/settings/hooks/use-company-settings"
import type { CompanySettingsInput } from "@/modules/settings/schemas/company-settings"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { InfoIcon } from "lucide-react"

function toNullable(value: string): string | null {
  const trimmed = value.trim()
  return trimmed === "" ? null : trimmed
}

export function FiscalSettingsForm() {
  const { settings, loading, saving, save } = useCompanySettings()

  const [fiscalRegime, setFiscalRegime] = React.useState("")
  const [fiscalEnvironment, setFiscalEnvironment] = React.useState("")
  const [nfeSeries, setNfeSeries] = React.useState("")
  const [nfceSeries, setNfceSeries] = React.useState("")
  const [fiscalProvider, setFiscalProvider] = React.useState("")
  const [formError, setFormError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!settings) {
      return
    }

    setFiscalRegime(settings.fiscalRegime ?? "")
    setFiscalEnvironment(settings.fiscalEnvironment ?? "")
    setNfeSeries(settings.nfeSeries ?? "")
    setNfceSeries(settings.nfceSeries ?? "")
    setFiscalProvider(settings.fiscalProvider ?? "")
  }, [settings])

  const handleSubmit = async () => {
    setFormError(null)

    const input: CompanySettingsInput = {
      fiscalRegime: toNullable(fiscalRegime),
      fiscalEnvironment: toNullable(fiscalEnvironment),
      nfeSeries: toNullable(nfeSeries),
      nfceSeries: toNullable(nfceSeries),
      fiscalProvider: toNullable(fiscalProvider),
    }

    const result = await save(input)

    if (result.error) {
      setFormError(result.message)
      return
    }

    toast.add({
      title: "Sucesso",
      description: "Configurações fiscais salvas.",
      type: "success",
    })
  }

  if (loading) {
    return <Skeleton className="h-48 w-full" />
  }

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Alert variant="default">
        <InfoIcon />
        <AlertTitle>Integração futura</AlertTitle>
        <AlertDescription>
          A emissão de documentos fiscais ainda não está disponível. Estes
          campos preparam a integração com o sistema emissor.
        </AlertDescription>
      </Alert>

      <Card tone="info">
        <CardHeader>
          <CardTitle>Parâmetros fiscais</CardTitle>
          <CardDescription>
            Regime tributário e séries de documentos fiscais.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <FieldGroup>
            <Field>
              <FieldLabel>Regime tributário</FieldLabel>
              <Input
                value={fiscalRegime}
                onChange={(event) => setFiscalRegime(event.target.value)}
                placeholder="Ex.: Simples Nacional, Lucro Presumido"
              />
            </Field>
            <Field>
              <FieldLabel>Ambiente fiscal</FieldLabel>
              <Input
                value={fiscalEnvironment}
                onChange={(event) => setFiscalEnvironment(event.target.value)}
                placeholder="Ex.: producao, homologacao"
              />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Série NFe</FieldLabel>
                <Input
                  value={nfeSeries}
                  onChange={(event) => setNfeSeries(event.target.value)}
                  placeholder="Ex.: 1"
                />
              </Field>
              <Field>
                <FieldLabel>Série NFC-e</FieldLabel>
                <Input
                  value={nfceSeries}
                  onChange={(event) => setNfceSeries(event.target.value)}
                  placeholder="Ex.: 1"
                />
              </Field>
            </div>
            <Field>
              <FieldLabel>Provedor fiscal</FieldLabel>
              <Input
                value={fiscalProvider}
                onChange={(event) => setFiscalProvider(event.target.value)}
                placeholder="Ex.: Nenhum"
              />
            </Field>
          </FieldGroup>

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
    </div>
  )
}
