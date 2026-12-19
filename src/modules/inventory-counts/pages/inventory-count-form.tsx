import * as React from "react"

import { useNavigate } from "react-router-dom"

import { useInventoryCountForm } from "@/modules/inventory-counts/hooks/use-inventory-count-form"
import { useStockLocations } from "@/modules/inventory/hooks/use-stock-locations"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { VariantPickerDialog } from "@/modules/inventory/components/variant-picker-dialog"
import { ArrowLeftIcon, PlusIcon, TrashIcon } from "lucide-react"

const TYPE_ITEMS: Record<string, string> = {
  full: "Completo",
  partial: "Parcial",
}

export function InventoryCountFormPage() {
  const navigate = useNavigate()
  const form = useInventoryCountForm()
  const { locations } = useStockLocations()
  const [pickerOpen, setPickerOpen] = React.useState(false)

  const handleCancel = () => {
    navigate("/inventario")
  }

  const handleSubmit = async () => {
    const result = await form.submit()

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: `Inventário ${result.data.code} criado.`,
      type: "success",
    })
    navigate(`/inventario/${result.data.id}`)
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
          Novo inventário
        </h1>
      </header>

      {form.formError && (
        <Alert variant="destructive">
          <AlertTitle>Erro</AlertTitle>
          <AlertDescription>{form.formError}</AlertDescription>
        </Alert>
      )}

      <Card tone="primary">
        <CardHeader>
          <CardTitle>Configuração</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
            <Field>
              <FieldLabel>Tipo</FieldLabel>
              <Select
                items={TYPE_ITEMS}
                value={form.type}
                onValueChange={(value) =>
                  form.setType((value ?? "full") as "full" | "partial")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="full">Completo</SelectItem>
                    <SelectItem value="partial">Parcial</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel>Local de estoque</FieldLabel>
              <Select
                value={form.locationId}
                onValueChange={(value) => form.setLocationId(value ?? "")}
              >
                <SelectTrigger aria-invalid={Boolean(form.fieldErrors.locationId) || undefined}>
                  <SelectValue placeholder="Selecione o local" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {locations.map((location) => (
                      <SelectItem key={location.id} value={location.id}>
                        {location.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {form.fieldErrors.locationId && (
                <FieldError>{form.fieldErrors.locationId}</FieldError>
              )}
            </Field>

            <Field orientation="horizontal" className="sm:col-span-2">
              <FieldLabel>
                Contagem cega (ocultar quantidade esperada durante a contagem)
              </FieldLabel>
              <Switch
                checked={form.blindCount}
                onCheckedChange={form.setBlindCount}
              />
            </Field>
          </div>
        </CardContent>
      </Card>

      {form.type === "partial" && (
        <Card tone="info">
          <CardHeader>
            <CardTitle>Produtos do escopo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPickerOpen(true)}
                >
                  <PlusIcon data-icon="inline-start" />
                  Adicionar produto
                </Button>
              </div>

              {form.fieldErrors.variants && (
                <FieldError>{form.fieldErrors.variants}</FieldError>
              )}

              {form.selectedVariants.length === 0 ? (
                <p className="rounded-xl bg-muted/50 p-4 text-center text-sm text-muted-foreground">
                  Nenhum produto selecionado. Busque produtos para limitar o escopo.
                </p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {form.selectedVariants.map((variant) => (
                    <li
                      key={variant.variantId}
                      className="flex items-center justify-between gap-2 rounded-lg bg-card px-3 py-2 ring-1 ring-foreground/10"
                    >
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-medium">
                          {variant.productName}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          {variant.productCode} · {variant.sku}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Remover"
                        onClick={() => form.removeVariant(variant.variantId)}
                      >
                        <TrashIcon />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Observações</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={form.notes}
            onChange={(event) => form.setNotes(event.target.value)}
            placeholder="Observações sobre esta contagem"
          />
        </CardContent>
      </Card>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={handleCancel}>
          Cancelar
        </Button>
        <Button disabled={form.submitting} onClick={() => void handleSubmit()}>
          {form.submitting ? "Criando…" : "Criar inventário"}
        </Button>
      </div>

      <VariantPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        locationId={form.locationId || null}
        onSelect={form.addVariant}
      />
    </div>
  )
}
