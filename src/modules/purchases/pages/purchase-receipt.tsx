import { useNavigate, useParams } from "react-router-dom"

import { usePurchaseReceipt } from "@/modules/purchases/hooks/use-purchase-receipt"
import { useStockLocations } from "@/modules/inventory/hooks/use-stock-locations"
import { formatCurrency, formatQuantity } from "@/lib/format"
import { parseDecimalInput } from "@/lib/parse-decimal"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DecimalInput } from "@/components/ui/decimal-input"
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
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { ArrowLeftIcon } from "lucide-react"

export function PurchaseReceiptPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const form = usePurchaseReceipt(orderId)
  const { locations } = useStockLocations()

  const handleCancel = () => {
    if (orderId) {
      navigate(`/compras/${orderId}`)
      return
    }
    navigate("/compras")
  }

  const handleSubmit = async () => {
    const result = await form.submit()

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: `Recebimento ${result.data.code} registrado.`,
      type: "success",
    })
    navigate(`/compras/${orderId}`)
  }

  if (form.loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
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
          Recebimento de compra
        </h1>
        {form.order && (
          <span className="text-sm text-muted-foreground">
            {form.order.code} · {form.order.supplierName}
          </span>
        )}
      </header>

      {form.formError && (
        <Alert variant="destructive">
          <AlertTitle>Erro</AlertTitle>
          <AlertDescription>{form.formError}</AlertDescription>
        </Alert>
      )}

      <Card tone="primary">
        <CardHeader>
          <CardTitle>Dados do recebimento</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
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

            <Field>
              <FieldLabel>Data e hora</FieldLabel>
              <Input
                type="datetime-local"
                value={form.receivedAt}
                onChange={(event) => form.setReceivedAt(event.target.value)}
              />
            </Field>

            <Field>
              <FieldLabel>Nº da nota</FieldLabel>
              <Input
                value={form.invoiceNumber}
                onChange={(event) => form.setInvoiceNumber(event.target.value)}
                placeholder="Número da nota fiscal"
              />
            </Field>

            <Field>
              <FieldLabel>Data da nota</FieldLabel>
              <Input
                type="date"
                value={form.invoiceDate}
                onChange={(event) => form.setInvoiceDate(event.target.value)}
              />
            </Field>

            <Field className="sm:col-span-2">
              <FieldLabel>Observações</FieldLabel>
              <Textarea
                value={form.notes}
                onChange={(event) => form.setNotes(event.target.value)}
                placeholder="Observações do recebimento"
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
          <div className="overflow-x-auto">
            <Table containerClassName="md:max-h-none">
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead className="text-right">Restante</TableHead>
                  <TableHead className="text-right">Receber</TableHead>
                  <TableHead className="text-right">Custo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {form.items.map((item) => {
                  const remaining = item.orderedQuantity - item.receivedQuantity
                  return (
                    <TableRow key={item.orderItemId}>
                      <TableCell>
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate font-medium">
                            {item.productName}
                          </span>
                          <span className="truncate text-xs text-muted-foreground">
                            {item.sku}
                            {item.attributes !== "—" ? ` · ${item.attributes}` : ""}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {formatQuantity(remaining)}
                      </TableCell>
                      <TableCell className="w-32 text-right">
                        <DecimalInput
                          value={item.quantity}
                          onValueChange={(value) =>
                            form.setItemQuantity(item.orderItemId, value)
                          }
                          maxDecimals={3}
                          placeholder="0"
                          className="text-right"
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-sm text-muted-foreground">
                          {formatCurrency(parseDecimalInput(item.unitCost))}
                        </span>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end rounded-lg bg-secondary/40 px-4 py-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Total do recebimento:</span>
              <span className="font-heading text-lg font-semibold text-primary">
                {formatCurrency(form.computedTotal)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contas a pagar</CardTitle>
        </CardHeader>
        <CardContent>
          <Field orientation="horizontal">
            <FieldLabel>Gerar contas a pagar (compra a prazo)</FieldLabel>
            <Switch
              checked={form.payableEnabled}
              onCheckedChange={form.setPayableEnabled}
            />
          </Field>

          {form.payableEnabled && (
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-3">
              <Field>
                <FieldLabel>Parcelas</FieldLabel>
                <Input
                  type="number"
                  min={1}
                  value={form.installmentCount}
                  onChange={(event) =>
                    form.setInstallmentCount(event.target.value)
                  }
                />
              </Field>

              <Field>
                <FieldLabel>1º vencimento</FieldLabel>
                <Input
                  type="date"
                  value={form.firstDueDate}
                  onChange={(event) => form.setFirstDueDate(event.target.value)}
                />
              </Field>

              <Field>
                <FieldLabel>Intervalo (dias)</FieldLabel>
                <Input
                  type="number"
                  min={0}
                  value={form.intervalDays}
                  onChange={(event) => form.setIntervalDays(event.target.value)}
                />
              </Field>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={handleCancel}>
          Cancelar
        </Button>
        <Button disabled={form.submitting} onClick={() => void handleSubmit()}>
          {form.submitting ? "Registrando…" : "Confirmar recebimento"}
        </Button>
      </div>
    </div>
  )
}
