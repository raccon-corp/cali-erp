import * as React from "react"

import { formatQuantity } from "@/lib/format"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useStockTransferForm } from "@/modules/inventory/hooks/use-stock-transfer-form"
import { VariantPickerDialog } from "@/modules/inventory/components/variant-picker-dialog"
import type { StockLocation } from "@/modules/inventory/schemas/stock-location"
import { PlusIcon, TrashIcon } from "lucide-react"

type StockTransferDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  locations: StockLocation[]
  onSaved: () => void
}

export function StockTransferDialog({
  open,
  onOpenChange,
  locations,
  onSaved,
}: StockTransferDialogProps) {
  const form = useStockTransferForm(locations)
  const wasOpenRef = React.useRef(false)

  const locationItems = React.useMemo<Record<string, string>>(
    () =>
      Object.fromEntries(
        form.activeLocations.map((location) => [location.id, location.name]),
      ),
    [form.activeLocations],
  )

  React.useEffect(() => {
    if (open && !wasOpenRef.current) {
      form.reset()
    }
    wasOpenRef.current = open
  }, [open, form.reset])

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
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Transferência entre locais</DialogTitle>
            <DialogDescription>
              Movimente produtos de um local para outro em uma única operação.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup>
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Origem</FieldLabel>
                <Select
                  items={locationItems}
                  value={form.fromLocationId}
                  onValueChange={(value) => form.setFromLocationId(value ?? "")}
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
                <FieldLabel>Destino</FieldLabel>
                <Select
                  items={locationItems}
                  value={form.toLocationId}
                  onValueChange={(value) => form.setToLocationId(value ?? "")}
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
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider uppercase">
                  Itens
                </span>
                <Button variant="secondary" size="sm" onClick={form.addItem}>
                  <PlusIcon data-icon="inline-start" />
                  Adicionar item
                </Button>
              </div>

              {form.items.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Nenhum item adicionado.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {form.items.map((item) => {
                    const available = item.variant
                      ? item.variant.quantity - item.variant.reservedQuantity
                      : 0

                    return (
                      <div
                        key={item.clientId}
                        className="flex items-center gap-2 rounded-none bg-secondary/40 p-3"
                      >
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          {item.variant ? (
                            <>
                              <span className="truncate text-sm font-medium">
                                {item.variant.productName}
                              </span>
                              <span className="truncate text-xs text-muted-foreground">
                                {item.variant.sku} · Disponível:{" "}
                                {formatQuantity(available)}
                              </span>
                            </>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              Nenhum produto selecionado
                            </span>
                          )}
                        </div>

                        <div className="w-28">
                          <DecimalInput
                            value={item.quantity}
                            onValueChange={(value) =>
                              form.setItemQuantity(item.clientId, value)
                            }
                            maxDecimals={3}
                            placeholder="Qtd"
                          />
                        </div>

                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Selecionar produto"
                            onClick={() => form.setPickingFor(item.clientId)}
                          >
                            <PlusIcon />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Remover item"
                            onClick={() => form.removeItem(item.clientId)}
                          >
                            <TrashIcon />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <Field>
              <FieldLabel>Observações</FieldLabel>
              <Textarea
                value={form.notes}
                onChange={(event) => form.setNotes(event.target.value)}
                placeholder="Observações da transferência"
              />
            </Field>

            {form.fieldError && <FieldError>{form.fieldError}</FieldError>}

            {form.formError && (
              <Alert variant="destructive">
                <AlertTitle>Erro ao concluir transferência</AlertTitle>
                <AlertDescription>{form.formError}</AlertDescription>
              </Alert>
            )}
          </FieldGroup>

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button disabled={form.submitting} onClick={() => void handleSubmit()}>
              {form.submitting ? "Aguarde…" : "Concluir transferência"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <VariantPickerDialog
        open={form.pickingFor !== null}
        onOpenChange={(value) => {
          if (!value) {
            form.setPickingFor(null)
          }
        }}
        locationId={form.fromLocationId || null}
        onSelect={(variant) => {
          if (form.pickingFor) {
            form.selectVariantFor(form.pickingFor, variant)
          }
        }}
      />
    </>
  )
}
