import * as React from "react"

import { useNavigate, useParams } from "react-router-dom"

import { PurchaseOrderItemsEditor } from "@/modules/purchases/components/purchase-order-items-editor"
import { usePurchaseOrderForm } from "@/modules/purchases/hooks/use-purchase-order-form"
import { useSupplierOptions } from "@/modules/purchases/hooks/use-supplier-options"
import { formatCurrency } from "@/lib/format"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CurrencyInput } from "@/components/ui/currency-input"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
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
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { VariantPickerDialog } from "@/modules/inventory/components/variant-picker-dialog"
import { ArrowLeftIcon } from "lucide-react"

export function PurchaseOrderFormPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const form = usePurchaseOrderForm(orderId)
  const { suppliers } = useSupplierOptions()
  const [pickerOpen, setPickerOpen] = React.useState(false)

  const isEditing = Boolean(orderId)

  const handleCancel = () => {
    if (isEditing && orderId) {
      navigate(`/compras/${orderId}`)
      return
    }
    navigate("/compras")
  }

  const handleSubmit = async (status: "draft" | "ordered") => {
    const result = await form.submit(status)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description:
        status === "ordered" ? "Pedido confirmado." : "Pedido salvo como rascunho.",
      type: "success",
    })
    navigate(`/compras/${result.data.id}`)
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
          {isEditing ? "Editar pedido" : "Novo pedido"}
        </h1>
      </header>

      {form.loading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-40 w-full" />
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
              <CardTitle>Dados do pedido</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                <Field className="sm:col-span-2">
                  <FieldLabel>Fornecedor</FieldLabel>
                  <Select
                    value={form.fields.supplierId}
                    onValueChange={(value) =>
                      form.setField("supplierId", value ?? "")
                    }
                  >
                    <SelectTrigger aria-invalid={Boolean(form.fieldErrors.supplierId) || undefined}>
                      <SelectValue placeholder="Selecione o fornecedor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {suppliers.map((supplier) => (
                          <SelectItem key={supplier.id} value={supplier.id}>
                            {supplier.tradeName ?? supplier.legalName}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {form.fieldErrors.supplierId && (
                    <FieldError>{form.fieldErrors.supplierId}</FieldError>
                  )}
                </Field>

                <Field>
                  <FieldLabel>Data de emissão</FieldLabel>
                  <Input
                    type="date"
                    value={form.fields.orderDate}
                    onChange={(event) =>
                      form.setField("orderDate", event.target.value)
                    }
                  />
                </Field>

                <Field>
                  <FieldLabel>Previsão de entrega</FieldLabel>
                  <Input
                    type="date"
                    value={form.fields.expectedDate}
                    onChange={(event) =>
                      form.setField("expectedDate", event.target.value)
                    }
                  />
                </Field>

                <Field className="sm:col-span-2">
                  <FieldLabel>Condição de pagamento</FieldLabel>
                  <Input
                    value={form.fields.paymentTerms}
                    onChange={(event) =>
                      form.setField("paymentTerms", event.target.value)
                    }
                    placeholder="Ex.: 30/60/90 dias"
                  />
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card tone="info">
            <CardHeader>
              <CardTitle>Itens</CardTitle>
            </CardHeader>
            <CardContent>
              <PurchaseOrderItemsEditor
                items={form.items}
                onAddClick={() => setPickerOpen(true)}
                onRemove={form.removeItem}
                onUpdate={form.updateItem}
              />
              {form.fieldErrors.items && (
                <FieldError>{form.fieldErrors.items}</FieldError>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Totais</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-3">
                <Field>
                  <FieldLabel>Desconto</FieldLabel>
                  <CurrencyInput
                    value={form.fields.discountAmount}
                    onValueChange={(value) =>
                      form.setField("discountAmount", value)
                    }
                    placeholder="0"
                  />
                </Field>

                <Field>
                  <FieldLabel>Frete</FieldLabel>
                  <CurrencyInput
                    value={form.fields.freightAmount}
                    onValueChange={(value) =>
                      form.setField("freightAmount", value)
                    }
                    placeholder="0"
                  />
                </Field>

                <Field>
                  <FieldLabel>Outras despesas</FieldLabel>
                  <CurrencyInput
                    value={form.fields.otherCosts}
                    onValueChange={(value) =>
                      form.setField("otherCosts", value)
                    }
                    placeholder="0"
                  />
                </Field>
              </div>

              <div className="flex flex-col gap-1 rounded-lg bg-secondary/40 px-4 py-3 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatCurrency(form.computedTotals.subtotal)}</span>
                </div>
                <div className="flex justify-between font-medium text-foreground">
                  <span>Total</span>
                  <span className="text-primary">
                    {formatCurrency(form.computedTotals.total)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Observações</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={form.fields.notes}
                onChange={(event) => form.setField("notes", event.target.value)}
                placeholder="Observações internas do pedido"
              />
            </CardContent>
          </Card>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={handleCancel}>
              Cancelar
            </Button>
            <Button
              variant="secondary"
              disabled={form.submitting}
              onClick={() => void handleSubmit("draft")}
            >
              {form.submitting ? "Salvando…" : "Salvar rascunho"}
            </Button>
            <Button
              disabled={form.submitting}
              onClick={() => void handleSubmit("ordered")}
            >
              {form.submitting ? "Aguarde…" : "Confirmar pedido"}
            </Button>
          </div>
        </>
      )}

      <VariantPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        locationId={null}
        onSelect={form.addItem}
      />
    </div>
  )
}
