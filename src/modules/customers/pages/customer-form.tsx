import { useNavigate, useParams } from "react-router-dom"

import { useCustomerForm } from "@/modules/customers/hooks/use-customer-form"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { ArrowLeftIcon } from "lucide-react"

const TYPE_LABELS: Record<string, string> = {
  person: "Pessoa física",
  company: "Empresa",
}

export function CustomerFormPage() {
  const { customerId } = useParams<{ customerId: string }>()
  const navigate = useNavigate()

  const { form, setField, loading, submitting, formError, submit } =
    useCustomerForm(customerId)

  const isEditing = Boolean(customerId)

  const handleCancel = () => {
    if (isEditing && customerId) {
      navigate(`/clientes/${customerId}`)
      return
    }
    navigate("/clientes")
  }

  const handleSubmit = async () => {
    const result = await submit()

    if (result.error) {
      return
    }

    toast.add({ title: "Sucesso", description: "Cliente salvo.", type: "success" })
    navigate("/clientes")
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Voltar"
          onClick={handleCancel}
        >
          <ArrowLeftIcon />
        </Button>
        <h1 className="border-l-4 border-primary pl-3 font-heading text-2xl font-semibold tracking-wider uppercase">
          {isEditing ? "Editar cliente" : "Novo cliente"}
        </h1>
      </header>

      {loading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <>
          {formError && (
            <Alert variant="destructive">
              <AlertTitle>Erro</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <Card tone="primary">
            <CardHeader>
              <CardTitle>Identificação</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field>
                  <FieldLabel>Tipo</FieldLabel>
                  <Select
                    items={TYPE_LABELS}
                    value={form.type}
                    onValueChange={(value) =>
                      setField("type", (value ?? "person") as "person" | "company")
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="person">Pessoa física</SelectItem>
                        <SelectItem value="company">Empresa</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field className="sm:col-span-2">
                  <FieldLabel>Nome</FieldLabel>
                  <Input
                    value={form.name}
                    onChange={(event) => setField("name", event.target.value)}
                    placeholder="Nome completo ou razão social"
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
                  <FieldLabel>Documento</FieldLabel>
                  <Input
                    value={form.document}
                    onChange={(event) => setField("document", event.target.value)}
                    placeholder="CPF ou CNPJ"
                  />
                </Field>
                <Field orientation="horizontal">
                  <FieldLabel>Ativo</FieldLabel>
                  <Switch
                    checked={form.isActive}
                    onCheckedChange={(checked) => setField("isActive", checked)}
                  />
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card tone="info">
            <CardHeader>
              <CardTitle>Contato</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field>
                  <FieldLabel>E-mail</FieldLabel>
                  <Input
                    type="email"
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
                <Field>
                  <FieldLabel>Celular</FieldLabel>
                  <Input
                    value={form.mobile}
                    onChange={(event) => setField("mobile", event.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel>Data de nascimento</FieldLabel>
                  <Input
                    type="date"
                    value={form.birthDate}
                    onChange={(event) => setField("birthDate", event.target.value)}
                  />
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card tone="success">
            <CardHeader>
              <CardTitle>Endereço</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Field>
                  <FieldLabel>CEP</FieldLabel>
                  <Input
                    value={form.zipCode}
                    onChange={(event) => setField("zipCode", event.target.value)}
                  />
                </Field>
                <Field className="lg:col-span-2">
                  <FieldLabel>Rua</FieldLabel>
                  <Input
                    value={form.street}
                    onChange={(event) => setField("street", event.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel>Número</FieldLabel>
                  <Input
                    value={form.streetNumber}
                    onChange={(event) => setField("streetNumber", event.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel>Complemento</FieldLabel>
                  <Input
                    value={form.complement}
                    onChange={(event) => setField("complement", event.target.value)}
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Observações</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={form.notes}
                onChange={(event) => setField("notes", event.target.value)}
                placeholder="Observações internas sobre o cliente"
              />
            </CardContent>
          </Card>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={handleCancel}>
              Cancelar
            </Button>
            <Button disabled={submitting} onClick={() => void handleSubmit()}>
              {submitting ? "Salvando…" : "Salvar"}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
