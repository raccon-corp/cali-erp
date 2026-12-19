import * as React from "react"

import {
  formatDecimalInput,
  parseDecimalInputStrict,
  parseIntegerInputStrict,
} from "@/lib/parse-decimal"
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
import { DecimalInput } from "@/components/ui/decimal-input"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { IntegerInput } from "@/components/ui/integer-input"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { ImageIcon } from "lucide-react"

type CompanyFormState = {
  legalName: string
  tradeName: string
  document: string
  stateRegistration: string
  municipalRegistration: string
  email: string
  phone: string
  zipCode: string
  street: string
  streetNumber: string
  complement: string
  district: string
  city: string
  state: string
  interestPercentMonth: string
  finePercent: string
  graceDays: string
  defaultDiscountLimitPercent: string
}

const EMPTY_FORM: CompanyFormState = {
  legalName: "",
  tradeName: "",
  document: "",
  stateRegistration: "",
  municipalRegistration: "",
  email: "",
  phone: "",
  zipCode: "",
  street: "",
  streetNumber: "",
  complement: "",
  district: "",
  city: "",
  state: "",
  interestPercentMonth: "",
  finePercent: "",
  graceDays: "",
  defaultDiscountLimitPercent: "",
}

function toNullable(value: string): string | null {
  const trimmed = value.trim()
  return trimmed === "" ? null : trimmed
}

export function CompanySettingsForm() {
  const { settings, loading, saving, save, uploadLogo } = useCompanySettings()

  const [form, setForm] = React.useState<CompanyFormState>(EMPTY_FORM)
  const [logoUrl, setLogoUrl] = React.useState<string | null>(null)
  const [uploadingLogo, setUploadingLogo] = React.useState(false)
  const [fieldError, setFieldError] = React.useState<string | null>(null)
  const [formError, setFormError] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (!settings) {
      return
    }

    setForm({
      legalName: settings.legalName ?? "",
      tradeName: settings.tradeName ?? "",
      document: settings.document ?? "",
      stateRegistration: settings.stateRegistration ?? "",
      municipalRegistration: settings.municipalRegistration ?? "",
      email: settings.email ?? "",
      phone: settings.phone ?? "",
      zipCode: settings.zipCode ?? "",
      street: settings.street ?? "",
      streetNumber: settings.streetNumber ?? "",
      complement: settings.complement ?? "",
      district: settings.district ?? "",
      city: settings.city ?? "",
      state: settings.state ?? "",
      interestPercentMonth: formatDecimalInput(settings.interestPercentMonth),
      finePercent: formatDecimalInput(settings.finePercent),
      graceDays: formatDecimalInput(settings.graceDays),
      defaultDiscountLimitPercent: formatDecimalInput(
        settings.defaultDiscountLimitPercent,
      ),
    })
    setLogoUrl(settings.logoUrl)
  }, [settings])

  const setField = (key: keyof CompanyFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleLogoChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    setUploadingLogo(true)
    setFormError(null)

    const result = await uploadLogo(file)

    setUploadingLogo(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    setLogoUrl(result.data)
    toast.add({
      title: "Sucesso",
      description: "Logo enviada. Salve para confirmar.",
      type: "success",
    })
  }

  const handleSubmit = async () => {
    setFieldError(null)
    setFormError(null)

    const interestPercentMonth = parseDecimalInputStrict(
      form.interestPercentMonth,
    )
    const finePercent = parseDecimalInputStrict(form.finePercent)
    const defaultDiscountLimitPercent = parseDecimalInputStrict(
      form.defaultDiscountLimitPercent,
    )
    const graceDays = parseIntegerInputStrict(form.graceDays)

    if (
      interestPercentMonth === null ||
      interestPercentMonth < 0 ||
      interestPercentMonth > 1000
    ) {
      setFieldError("Informe um juro mensal válido.")
      return
    }

    if (finePercent === null || finePercent < 0 || finePercent > 100) {
      setFieldError("Informe uma multa válida.")
      return
    }

    if (
      defaultDiscountLimitPercent === null ||
      defaultDiscountLimitPercent < 0 ||
      defaultDiscountLimitPercent > 100
    ) {
      setFieldError("Informe um limite de desconto válido.")
      return
    }

    if (graceDays === null || graceDays < 0) {
      setFieldError("Informe uma carência válida.")
      return
    }

    const input: CompanySettingsInput = {
      legalName: toNullable(form.legalName),
      tradeName: toNullable(form.tradeName),
      document: toNullable(form.document),
      stateRegistration: toNullable(form.stateRegistration),
      municipalRegistration: toNullable(form.municipalRegistration),
      email: toNullable(form.email),
      phone: toNullable(form.phone),
      zipCode: toNullable(form.zipCode),
      street: toNullable(form.street),
      streetNumber: toNullable(form.streetNumber),
      complement: toNullable(form.complement),
      district: toNullable(form.district),
      city: toNullable(form.city),
      state: toNullable(form.state),
      logoUrl,
      interestPercentMonth,
      finePercent,
      graceDays,
      defaultDiscountLimitPercent,
    }

    const result = await save(input)

    if (result.error) {
      setFormError(result.message)
      return
    }

    toast.add({
      title: "Sucesso",
      description: "Dados da empresa salvos.",
      type: "success",
    })
  }

  if (loading) {
    return <Skeleton className="h-96 w-full" />
  }

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <Card tone="primary">
        <CardHeader>
          <CardTitle>Dados da empresa</CardTitle>
          <CardDescription>
            Informações legais, de contato e parâmetros financeiros.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex items-start gap-4">
            <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted ring-1 ring-foreground/10">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt="Logo da empresa"
                  className="size-full object-cover"
                />
              ) : (
                <ImageIcon className="size-8 text-muted-foreground" />
              )}
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-sm text-muted-foreground">
                Logo exibida em comprovantes e relatórios (JPG, PNG ou WebP, até
                5MB).
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => void handleLogoChange(event)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploadingLogo}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploadingLogo ? "Enviando…" : "Enviar logo"}
              </Button>
            </div>
          </div>

          <FieldGroup className="@container/field-group">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field>
                <FieldLabel>Razão social</FieldLabel>
                <Input
                  value={form.legalName}
                  onChange={(event) => setField("legalName", event.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel>Nome fantasia</FieldLabel>
                <Input
                  value={form.tradeName}
                  onChange={(event) => setField("tradeName", event.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel>CNPJ</FieldLabel>
                <Input
                  value={form.document}
                  onChange={(event) => setField("document", event.target.value)}
                  placeholder="00.000.000/0000-00"
                />
              </Field>
              <Field>
                <FieldLabel>Inscrição estadual</FieldLabel>
                <Input
                  value={form.stateRegistration}
                  onChange={(event) =>
                    setField("stateRegistration", event.target.value)
                  }
                />
              </Field>
              <Field>
                <FieldLabel>Inscrição municipal</FieldLabel>
                <Input
                  value={form.municipalRegistration}
                  onChange={(event) =>
                    setField("municipalRegistration", event.target.value)
                  }
                />
              </Field>
              <Field>
                <FieldLabel>E-mail</FieldLabel>
                <Input
                  value={form.email}
                  onChange={(event) => setField("email", event.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel>Telefone</FieldLabel>
                <Input
                  value={form.phone}
                  onChange={(event) => setField("phone", event.target.value)}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field>
                <FieldLabel>CEP</FieldLabel>
                <Input
                  value={form.zipCode}
                  onChange={(event) => setField("zipCode", event.target.value)}
                />
              </Field>
              <Field className="lg:col-span-2">
                <FieldLabel>Logradouro</FieldLabel>
                <Input
                  value={form.street}
                  onChange={(event) => setField("street", event.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel>Número</FieldLabel>
                <Input
                  value={form.streetNumber}
                  onChange={(event) =>
                    setField("streetNumber", event.target.value)
                  }
                />
              </Field>
              <Field>
                <FieldLabel>Complemento</FieldLabel>
                <Input
                  value={form.complement}
                  onChange={(event) =>
                    setField("complement", event.target.value)
                  }
                />
              </Field>
              <Field>
                <FieldLabel>Bairro</FieldLabel>
                <Input
                  value={form.district}
                  onChange={(event) => setField("district", event.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel>Cidade</FieldLabel>
                <Input
                  value={form.city}
                  onChange={(event) => setField("city", event.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel>UF</FieldLabel>
                <Input
                  value={form.state}
                  onChange={(event) => setField("state", event.target.value)}
                  maxLength={2}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field data-invalid={Boolean(fieldError)}>
                <FieldLabel>Juros mensal (%)</FieldLabel>
                <DecimalInput
                  value={form.interestPercentMonth}
                  onValueChange={(value) =>
                    setField("interestPercentMonth", value)
                  }
                  maxDecimals={3}
                  aria-invalid={Boolean(fieldError)}
                />
              </Field>
              <Field>
                <FieldLabel>Multa (%)</FieldLabel>
                <DecimalInput
                  value={form.finePercent}
                  onValueChange={(value) => setField("finePercent", value)}
                  maxDecimals={3}
                />
              </Field>
              <Field>
                <FieldLabel>Carência (dias)</FieldLabel>
                <IntegerInput
                  value={form.graceDays}
                  onValueChange={(value) => setField("graceDays", value)}
                />
              </Field>
              <Field>
                <FieldLabel>Limite de desconto (%)</FieldLabel>
                <DecimalInput
                  value={form.defaultDiscountLimitPercent}
                  onValueChange={(value) =>
                    setField("defaultDiscountLimitPercent", value)
                  }
                  maxDecimals={3}
                />
              </Field>
            </div>

            {fieldError && <FieldError>{fieldError}</FieldError>}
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
