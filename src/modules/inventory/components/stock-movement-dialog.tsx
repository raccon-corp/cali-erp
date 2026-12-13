import * as React from "react"

import { formatCurrency, formatQuantity } from "@/lib/format"
import { parseDecimalInputStrict } from "@/lib/parse-decimal"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { CurrencyInput } from "@/components/ui/currency-input"
import { DecimalInput } from "@/components/ui/decimal-input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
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
import { useStockMovementForm } from "@/modules/inventory/hooks/use-stock-movement-form"
import { VariantPickerDialog } from "@/modules/inventory/components/variant-picker-dialog"
import type { StockLocation } from "@/modules/inventory/schemas/stock-location"
import type { StockVariantSearchResult } from "@/modules/inventory/schemas/stock-variant"

const TYPE_OPTIONS = [
  { value: "entry", label: "Entrada" },
  { value: "exit", label: "Saída" },
  { value: "loss", label: "Perda" },
  { value: "damage", label: "Avaria" },
  { value: "return", label: "Devolução" },
  { value: "adjustment", label: "Ajuste" },
] as const

const TYPE_ITEMS: Record<string, string> = Object.fromEntries(
  TYPE_OPTIONS.map((option) => [option.value, option.label]),
)

const DIRECTION_ITEMS: Record<string, string> = {
  in: "Aumentar saldo",
  out: "Reduzir saldo",
}

type StockMovementDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  locations: StockLocation[]
  initial?: { locationId?: string; variant?: StockVariantSearchResult } | null
  onSaved: () => void
}

export function StockMovementDialog({
  open,
  onOpenChange,
  locations,
  initial,
  onSaved,
}: StockMovementDialogProps) {
  const form = useStockMovementForm(locations)
  const [pickerOpen, setPickerOpen] = React.useState(false)
  const wasOpenRef = React.useRef(false)

  React.useEffect(() => {
    if (open && !wasOpenRef.current) {
      form.reset(initial ?? undefined)
    }
    wasOpenRef.current = open
  }, [open, initial, form.reset])

  const locationItems = React.useMemo<Record<string, string>>(
    () =>
      Object.fromEntries(
        form.activeLocations.map((location) => [location.id, location.name]),
      ),
    [form.activeLocations],
  )

  const parsedQuantity = parseDecimalInputStrict(form.quantity)
  const currentQuantity = form.variant?.quantity ?? 0
  const delta = form.isInbound ? (parsedQuantity ?? 0) : -(parsedQuantity ?? 0)
  const previewQuantity = currentQuantity + delta

  const handleSubmit = async () => {
    const result = await form.submit()

    if (result.error) {
      return
    }

    onSaved()
    onOpenChange(false)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Nova movimentação</DialogTitle>
            <DialogDescription>
              Registre uma entrada, saída, perda, avaria, devolução ou ajuste.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup>
            <Field>
              <FieldLabel>Local</FieldLabel>
              <Select
                items={locationItems}
                value={form.locationId}
                onValueChange={(value) => {
                  form.setLocationId(value ?? "")
                  form.clearVariant()
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {form.activeLocations.map((location) => (
                      <SelectItem key={location.id} value={location.id}>
                        {location.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel>Produto</FieldLabel>
              <Button
                type="button"
                variant="outline"
                className="w-full justify-start"
                onClick={() => setPickerOpen(true)}
              >
                {form.variant
                  ? `${form.variant.productName} — ${form.variant.sku}`
                  : "Selecionar produto"}
              </Button>
            </Field>

            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Tipo</FieldLabel>
                <Select
                  items={TYPE_ITEMS}
                  value={form.type}
                  onValueChange={(value) =>
                    form.setType(value as (typeof TYPE_OPTIONS)[number]["value"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {TYPE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              {form.type === "adjustment" && (
                <Field>
                  <FieldLabel>Direção</FieldLabel>
                  <Select
                    items={DIRECTION_ITEMS}
                    value={form.adjustmentDirection}
                    onValueChange={(value) =>
                      form.setAdjustmentDirection(
                        (value ?? "in") as "in" | "out",
                      )
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="in">Aumentar saldo</SelectItem>
                        <SelectItem value="out">Reduzir saldo</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              )}
            </div>

            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Quantidade</FieldLabel>
                <DecimalInput
                  value={form.quantity}
                  onValueChange={form.setQuantity}
                  maxDecimals={3}
                  placeholder="0"
                />
              </Field>

              <Field>
                <FieldLabel>Custo unitário</FieldLabel>
                {form.unitCostEditable ? (
                  <CurrencyInput
                    value={form.unitCost}
                    onValueChange={form.setUnitCost}
                    placeholder="0"
                  />
                ) : (
                  <div className="flex h-10 items-center text-sm text-muted-foreground">
                    {formatCurrency(form.variant?.averageCost ?? 0)} (custo médio)
                  </div>
                )}
              </Field>
            </div>

            <Field>
              <FieldLabel>Motivo</FieldLabel>
              <Textarea
                value={form.reason}
                onChange={(event) => form.setReason(event.target.value)}
                placeholder="Descreva o motivo desta movimentação"
              />
            </Field>

            <Field>
              <FieldLabel>Data e hora</FieldLabel>
              <Input
                type="datetime-local"
                value={form.movementDate}
                onChange={(event) => form.setMovementDate(event.target.value)}
              />
            </Field>

            {form.variant && (
              <div className="rounded-none bg-secondary/40 px-4 py-3 text-sm text-muted-foreground">
                Saldo atual: {formatQuantity(currentQuantity)} · Disponível:{" "}
                {formatQuantity(
                  currentQuantity - (form.variant.reservedQuantity ?? 0),
                )}
                {parsedQuantity !== null && parsedQuantity > 0 && (
                  <>
                    {" "}
                    · Novo saldo: {formatQuantity(previewQuantity)}
                  </>
                )}
              </div>
            )}

            {form.fieldError && (
              <FieldError>{form.fieldError}</FieldError>
            )}

            {form.formError && (
              <Alert variant="destructive">
                <AlertTitle>Erro ao registrar movimentação</AlertTitle>
                <AlertDescription>{form.formError}</AlertDescription>
              </Alert>
            )}
          </FieldGroup>

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button disabled={form.submitting} onClick={() => void handleSubmit()}>
              {form.submitting ? "Aguarde…" : "Registrar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <VariantPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        locationId={form.locationId || null}
        onSelect={form.selectVariant}
      />
    </>
  )
}
