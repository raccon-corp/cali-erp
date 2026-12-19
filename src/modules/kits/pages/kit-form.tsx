import { useNavigate, useParams } from "react-router-dom"

import { KitItemsEditor } from "@/modules/kits/components/kit-items-editor"
import { useKitForm } from "@/modules/kits/hooks/use-kit-form"
import { formatCurrency, formatPercent } from "@/lib/format"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DecimalInput } from "@/components/ui/decimal-input"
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

const MODE_LABELS: Record<string, string> = {
  margin: "Margem",
  markup: "Markup",
}

export function KitFormPage() {
  const { kitId } = useParams<{ kitId: string }>()
  const navigate = useNavigate()

  const form = useKitForm(kitId)

  const isEditing = Boolean(kitId)

  const handleCancel = () => {
    if (isEditing && kitId) {
      navigate(`/kits/${kitId}`)
      return
    }
    navigate("/kits")
  }

  const handleSubmit = async () => {
    const result = await form.submit()

    if (result.error) {
      return
    }

    toast.add({ title: "Sucesso", description: "Kit salvo.", type: "success" })
    navigate("/kits")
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
          {isEditing ? "Editar kit" : "Novo kit"}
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
              <CardTitle>Dados gerais</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field className="sm:col-span-2">
                  <FieldLabel>Nome</FieldLabel>
                  <Input
                    value={form.name}
                    onChange={(event) => form.setName(event.target.value)}
                    placeholder="Nome do kit"
                  />
                </Field>
                <Field className="sm:col-span-2">
                  <FieldLabel>Descrição</FieldLabel>
                  <Textarea
                    value={form.description}
                    onChange={(event) => form.setDescription(event.target.value)}
                    placeholder="Descrição opcional"
                  />
                </Field>
                <Field orientation="horizontal">
                  <FieldLabel>Ativo</FieldLabel>
                  <Switch
                    checked={form.isActive}
                    onCheckedChange={form.setIsActive}
                  />
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card tone="info">
            <CardHeader>
              <CardTitle>Componentes</CardTitle>
            </CardHeader>
            <CardContent>
              <KitItemsEditor
                items={form.items}
                onAdd={form.addItem}
                onRemove={form.removeItem}
                onQuantityChange={form.setItemQuantity}
              />
            </CardContent>
          </Card>

          <Card tone="success">
            <CardHeader>
              <CardTitle>Precificação</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field>
                  <FieldLabel>Modo</FieldLabel>
                  <Select
                    items={MODE_LABELS}
                    value={form.pricingMode}
                    onValueChange={(value) =>
                      form.setPricingMode((value ?? "margin") as "margin" | "markup")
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
                <Field>
                  <FieldLabel>Margem desejada (%)</FieldLabel>
                  <DecimalInput
                    value={form.marginText}
                    onValueChange={form.setMarginText}
                    maxDecimals={3}
                  />
                </Field>
                <Field>
                  <FieldLabel>Markup (%)</FieldLabel>
                  <DecimalInput
                    value={form.markupText}
                    onValueChange={form.setMarkupText}
                    maxDecimals={3}
                  />
                </Field>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-secondary/40 p-4 sm:grid-cols-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-medium text-muted-foreground uppercase">
                    Custo total
                  </span>
                  <span className="font-heading text-xl font-semibold">
                    {formatCurrency(form.totalCost)}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-medium text-muted-foreground uppercase">
                    Preço sugerido
                  </span>
                  <span className="font-heading text-xl font-semibold text-primary">
                    {formatCurrency(form.suggestedPrice)}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-medium text-muted-foreground uppercase">
                    Margem praticada
                  </span>
                  <span className="font-heading text-xl font-semibold">
                    {formatPercent(form.marginPercent)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={handleCancel}>
              Cancelar
            </Button>
            <Button
              disabled={form.submitting || form.items.length === 0}
              onClick={() => void handleSubmit()}
            >
              {form.submitting ? "Salvando…" : "Salvar"}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
