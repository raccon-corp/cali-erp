import * as React from "react"

import { parseDecimalInputStrict } from "@/lib/parse-decimal"
import { usePriceAdjustment } from "@/modules/pricing/hooks/use-price-adjustment"
import { PriceAdjustmentPreviewTable } from "@/modules/pricing/components/price-adjustment-preview-table"
import { useCategories } from "@/modules/products/hooks/use-categories"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CurrencyInput } from "@/components/ui/currency-input"
import { DecimalInput } from "@/components/ui/decimal-input"
import {
  Field,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"

type PriceAdjustmentFormProps = {
  selectedIds: string[]
  onApplied: () => void
  onCancel: () => void
}

export function PriceAdjustmentForm({
  selectedIds,
  onApplied,
  onCancel,
}: PriceAdjustmentFormProps) {
  const { preview, previewing, applying, error, runPreview, apply, reset } =
    usePriceAdjustment()
  const { categories } = useCategories()

  const [description, setDescription] = React.useState("")
  const [reason, setReason] = React.useState("")
  const [scope, setScope] = React.useState<"all" | "category" | "selected">(
    selectedIds.length > 0 ? "selected" : "all",
  )
  const [categoryId, setCategoryId] = React.useState<string | null>(null)
  const [calculationMode, setCalculationMode] = React.useState<
    "current_price" | "recalculate"
  >("current_price")
  const [valueType, setValueType] = React.useState<"percentage" | "value">(
    "percentage",
  )
  const [direction, setDirection] = React.useState<"increase" | "decrease">(
    "increase",
  )
  const [value, setValue] = React.useState("")

  const categoryItems: Record<string, string> = {}

  for (const category of categories) {
    categoryItems[category.id] = category.name
  }

  const selectedEmpty = scope === "selected" && selectedIds.length === 0

  const buildInput = () => {
    const parsedValue = parseDecimalInputStrict(value) ?? 0
    const signedValue =
      direction === "decrease" ? -Math.abs(parsedValue) : Math.abs(parsedValue)

    return {
      description: description.trim(),
      reason: reason.trim() || null,
      scope,
      categoryId: scope === "category" ? categoryId : null,
      variantIds: scope === "selected" ? selectedIds : [],
      calculationMode,
      valueType: calculationMode === "recalculate" ? "percentage" : valueType,
      value: calculationMode === "recalculate" ? 0 : signedValue,
    }
  }

  const handlePreview = async () => {
    await runPreview(buildInput())
  }

  const handleApply = async () => {
    const result = await apply(buildInput())

    if (result.error) {
      return
    }

    toast.add({
      title: "Sucesso",
      description: `Reajuste aplicado em ${result.data.appliedCount} variação(ões).`,
      type: "success",
    })
    reset()
    onApplied()
  }

  const canApply =
    preview !== null && preview.invalidCount === 0 && !applying

  return (
    <div className="flex flex-col gap-6">
      <Card tone="primary">
        <CardHeader>
          <CardTitle>Configuração do reajuste</CardTitle>
          <CardDescription>
            Informe o escopo e o critério do reajuste e gere a prévia antes de
            confirmar.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 lg:grid-cols-3">
            <Field className="md:col-span-2 lg:col-span-3">
              <FieldLabel>Descrição</FieldLabel>
              <Input
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Ex.: Reajuste de janeiro"
              />
            </Field>

            <Field>
              <FieldLabel>Escopo</FieldLabel>
              <Select
                items={{
                  all: "Todas as variações ativas",
                  category: "Por categoria",
                  selected: `Selecionadas (${selectedIds.length})`,
                }}
                value={scope}
                onValueChange={(value) =>
                  setScope((value ?? "all") as "all" | "category" | "selected")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">Todas as variações ativas</SelectItem>
                    <SelectItem value="category">Por categoria</SelectItem>
                    <SelectItem value="selected">
                      Variações selecionadas ({selectedIds.length})
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            {scope === "category" && (
              <Field>
                <FieldLabel>Categoria</FieldLabel>
                <Select
                  items={categoryItems}
                  value={categoryId ?? ""}
                  onValueChange={(value) => setCategoryId(value || null)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            )}

            <Field>
              <FieldLabel>Modo de cálculo</FieldLabel>
              <Select
                items={{
                  current_price: "Preço atual",
                  recalculate: "Recalcular preço",
                }}
                value={calculationMode}
                onValueChange={(value) =>
                  setCalculationMode(
                    (value ?? "current_price") as
                      | "current_price"
                      | "recalculate",
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="current_price">Preço atual</SelectItem>
                    <SelectItem value="recalculate">
                      Recalcular pela margem/markup
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            {calculationMode === "current_price" && (
              <>
                <Field>
                  <FieldLabel>Tipo</FieldLabel>
                  <Select
                    items={{ percentage: "Percentual", value: "Valor" }}
                    value={valueType}
                    onValueChange={(value) =>
                      setValueType(
                        (value ?? "percentage") as "percentage" | "value",
                      )
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="percentage">Percentual</SelectItem>
                        <SelectItem value="value">Valor</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel>Direção</FieldLabel>
                  <Select
                    items={{ increase: "Aumentar", decrease: "Reduzir" }}
                    value={direction}
                    onValueChange={(value) =>
                      setDirection(
                        (value ?? "increase") as "increase" | "decrease",
                      )
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="increase">Aumentar</SelectItem>
                        <SelectItem value="decrease">Reduzir</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel>
                    {valueType === "percentage" ? "Percentual (%)" : "Valor"}
                  </FieldLabel>
                  {valueType === "percentage" ? (
                    <DecimalInput
                      value={value}
                      onValueChange={setValue}
                      placeholder="0"
                      maxDecimals={3}
                    />
                  ) : (
                    <CurrencyInput
                      value={value}
                      onValueChange={setValue}
                      placeholder="0,00"
                    />
                  )}
                </Field>
              </>
            )}

            <Field className="md:col-span-2 lg:col-span-3">
              <FieldLabel>Motivo</FieldLabel>
              <Textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Motivo do reajuste (opcional)"
                rows={4}
              />
            </Field>
          </div>

          {selectedEmpty && (
            <Alert variant="destructive">
              <AlertTitle>Sem variações selecionadas</AlertTitle>
              <AlertDescription>
                Volte para a lista de preços e selecione variações, ou use outro
                escopo.
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertTitle>Erro</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
            <Button
              variant="secondary"
              disabled={previewing || selectedEmpty}
              onClick={() => void handlePreview()}
            >
              {previewing ? "Calculando…" : "Prévia"}
            </Button>
            <Button
              disabled={!canApply || selectedEmpty}
              onClick={() => void handleApply()}
            >
              {applying ? "Aplicando…" : "Aplicar reajuste"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {preview && (
        <Card tone="info">
          <CardHeader>
            <CardTitle>Prévia</CardTitle>
            <CardDescription>
              {preview.validCount} variação(ões) válida(s) ·{" "}
              {preview.invalidCount} inválida(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PriceAdjustmentPreviewTable items={preview.items} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
