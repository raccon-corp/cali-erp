import { useNavigate, useParams } from "react-router-dom"

import { useSupplierForm } from "@/modules/purchases/hooks/use-supplier-form"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { ArrowLeftIcon } from "lucide-react"

export function SupplierFormPage() {
  const { supplierId } = useParams<{ supplierId: string }>()
  const navigate = useNavigate()
  const form = useSupplierForm(supplierId)

  const isEditing = Boolean(supplierId)

  const handleCancel = () => {
    navigate("/compras/fornecedores")
  }

  const handleSubmit = async () => {
    const result = await form.submit()

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: "Fornecedor salvo.",
      type: "success",
    })
    navigate("/compras/fornecedores")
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
          {isEditing ? "Editar fornecedor" : "Novo fornecedor"}
        </h1>
      </header>

      {form.loading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <>
          {form.formError && (
            <Alert variant="destructive">
              <AlertTitle>Erro</AlertTitle>
              <AlertDescription>{form.formError}</AlertDescription>
            </Alert>
          )}

          <Card tone="primary">
            <CardHeader>
              <CardTitle>Identificação</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel>Razão social</FieldLabel>
                  <Input
                    value={form.fields.legalName}
                    onChange={(event) =>
                      form.setField("legalName", event.target.value)
                    }
                    aria-invalid={Boolean(form.fieldErrors.legalName) || undefined}
                  />
                  {form.fieldErrors.legalName && (
                    <FieldError>{form.fieldErrors.legalName}</FieldError>
                  )}
                </Field>

                <Field>
                  <FieldLabel>Nome fantasia</FieldLabel>
                  <Input
                    value={form.fields.tradeName}
                    onChange={(event) =>
                      form.setField("tradeName", event.target.value)
                    }
                  />
                </Field>

                <Field>
                  <FieldLabel>Documento (CPF/CNPJ)</FieldLabel>
                  <Input
                    value={form.fields.document}
                    onChange={(event) =>
                      form.setField("document", event.target.value)
                    }
                  />
                </Field>

                <Field>
                  <FieldLabel>Prazo de pagamento (dias)</FieldLabel>
                  <Input
                    type="number"
                    min={0}
                    value={form.fields.paymentTermsDays}
                    onChange={(event) =>
                      form.setField("paymentTermsDays", event.target.value)
                    }
                    aria-invalid={Boolean(form.fieldErrors.paymentTermsDays) || undefined}
                  />
                  {form.fieldErrors.paymentTermsDays && (
                    <FieldError>{form.fieldErrors.paymentTermsDays}</FieldError>
                  )}
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contato</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel>Nome do contato</FieldLabel>
                  <Input
                    value={form.fields.contactName}
                    onChange={(event) =>
                      form.setField("contactName", event.target.value)
                    }
                  />
                </Field>

                <Field>
                  <FieldLabel>E-mail</FieldLabel>
                  <Input
                    type="email"
                    value={form.fields.email}
                    onChange={(event) => form.setField("email", event.target.value)}
                  />
                </Field>

                <Field>
                  <FieldLabel>Telefone</FieldLabel>
                  <Input
                    value={form.fields.phone}
                    onChange={(event) => form.setField("phone", event.target.value)}
                  />
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Endereço</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel>CEP</FieldLabel>
                  <Input
                    value={form.fields.zipCode}
                    onChange={(event) => form.setField("zipCode", event.target.value)}
                  />
                </Field>

                <Field>
                  <FieldLabel>Logradouro</FieldLabel>
                  <Input
                    value={form.fields.street}
                    onChange={(event) => form.setField("street", event.target.value)}
                  />
                </Field>

                <Field>
                  <FieldLabel>Número</FieldLabel>
                  <Input
                    value={form.fields.streetNumber}
                    onChange={(event) =>
                      form.setField("streetNumber", event.target.value)
                    }
                  />
                </Field>

                <Field>
                  <FieldLabel>Complemento</FieldLabel>
                  <Input
                    value={form.fields.complement}
                    onChange={(event) =>
                      form.setField("complement", event.target.value)
                    }
                  />
                </Field>

                <Field>
                  <FieldLabel>Bairro</FieldLabel>
                  <Input
                    value={form.fields.district}
                    onChange={(event) => form.setField("district", event.target.value)}
                  />
                </Field>

                <Field>
                  <FieldLabel>Cidade</FieldLabel>
                  <Input
                    value={form.fields.city}
                    onChange={(event) => form.setField("city", event.target.value)}
                  />
                </Field>

                <Field>
                  <FieldLabel>UF</FieldLabel>
                  <Input
                    value={form.fields.state}
                    onChange={(event) => form.setField("state", event.target.value)}
                    maxLength={2}
                  />
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Observações e status</CardTitle>
            </CardHeader>
            <CardContent>
              <Field>
                <FieldLabel>Observações</FieldLabel>
                <Textarea
                  value={form.fields.notes}
                  onChange={(event) => form.setField("notes", event.target.value)}
                  placeholder="Observações sobre o fornecedor"
                />
              </Field>

              <Field orientation="horizontal">
                <FieldLabel>Fornecedor ativo</FieldLabel>
                <Switch
                  checked={form.fields.isActive}
                  onCheckedChange={(checked) => form.setField("isActive", checked)}
                />
              </Field>
            </CardContent>
          </Card>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={handleCancel}>
              Cancelar
            </Button>
            <Button disabled={form.submitting} onClick={() => void handleSubmit()}>
              {form.submitting ? "Salvando…" : "Salvar"}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
