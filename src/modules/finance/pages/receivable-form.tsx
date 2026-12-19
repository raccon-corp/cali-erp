import { useNavigate, useParams } from "react-router-dom"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CurrencyInput } from "@/components/ui/currency-input"
import { DecimalInput } from "@/components/ui/decimal-input"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { IntegerInput } from "@/components/ui/integer-input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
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

import { useFinanceLookups } from "@/modules/finance/hooks/use-finance-lookups"
import { useFinancialCategories } from "@/modules/finance/hooks/use-financial-categories"
import { useReceivableForm } from "@/modules/finance/hooks/use-receivable-form"
import {
  RECEIVABLE_KIND_LABELS,
  RECEIVABLE_KINDS,
  type ReceivableKind,
} from "@/modules/finance/lib/financial-labels"
import { formatCurrency, formatDate } from "@/lib/format"
import { ArrowLeftIcon } from "lucide-react"

export function ReceivableFormPage() {
  const { receivableId } = useParams<{ receivableId: string }>()
  const navigate = useNavigate()
  const form = useReceivableForm(receivableId)
  const { customers } = useFinanceLookups()
  const { categories } = useFinancialCategories()

  const handleCancel = () => {
    if (receivableId) {
      navigate(`/financeiro/contas-a-receber/${receivableId}`)
      return
    }

    navigate("/financeiro/contas-a-receber")
  }

  const handleSubmit = async () => {
    const result = await form.submit()

    if (result.error) {
      return
    }

    toast.add({
      title: "Sucesso",
      description: form.isEditing
        ? "Conta a receber atualizada."
        : "Conta a receber criada.",
      type: "success",
    })
    navigate(`/financeiro/contas-a-receber/${result.data.id}`)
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
          {form.isEditing ? "Editar conta a receber" : "Nova conta a receber"}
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
              <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel>Cliente</FieldLabel>
                  <Select
                    items={Object.fromEntries(
                      customers.map((customer) => [customer.id, customer.name]),
                    )}
                    value={form.customerId ?? undefined}
                    onValueChange={(value) => form.setCustomerId(value ?? null)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {customers.map((customer) => (
                          <SelectItem key={customer.id} value={customer.id}>
                            {customer.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel>Categoria</FieldLabel>
                  <Select
                    items={Object.fromEntries(
                      categories.map((category) => [category.id, category.name]),
                    )}
                    value={form.categoryId ?? undefined}
                    onValueChange={(value) => form.setCategoryId(value ?? null)}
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

                <Field className="sm:col-span-2">
                  <FieldLabel>Descrição</FieldLabel>
                  <Input
                    value={form.description}
                    onChange={(event) => form.setDescription(event.target.value)}
                    placeholder="Descrição da conta"
                  />
                </Field>

                <Field>
                  <FieldLabel>Data do documento</FieldLabel>
                  <Input
                    type="date"
                    value={form.documentDate}
                    onChange={(event) => form.setDocumentDate(event.target.value)}
                  />
                </Field>

                <Field>
                  <FieldLabel>Competência</FieldLabel>
                  <Input
                    type="date"
                    value={form.competenceDate}
                    onChange={(event) =>
                      form.setCompetenceDate(event.target.value)
                    }
                  />
                </Field>

                <Field className="sm:col-span-2">
                  <FieldLabel>Observações</FieldLabel>
                  <Textarea
                    value={form.notes}
                    onChange={(event) => form.setNotes(event.target.value)}
                    placeholder="Observações adicionais"
                  />
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card tone="info">
            <CardHeader>
              <CardTitle>Parcelas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
                <Field>
                  <FieldLabel>Forma de recebimento</FieldLabel>
                  <Select
                    items={Object.fromEntries(
                      RECEIVABLE_KINDS.map((kind) => [
                        kind,
                        RECEIVABLE_KIND_LABELS[kind],
                      ]),
                    )}
                    value={form.kind}
                    onValueChange={(value) =>
                      form.setKind((value ?? "other") as ReceivableKind)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {RECEIVABLE_KINDS.map((kind) => (
                          <SelectItem key={kind} value={kind}>
                            {RECEIVABLE_KIND_LABELS[kind]}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel>Taxa (%)</FieldLabel>
                  <DecimalInput
                    value={form.feePercent}
                    onValueChange={form.setFeePercent}
                    maxDecimals={3}
                    disabled={form.isEditing}
                    placeholder="0"
                  />
                </Field>

                <Field>
                  <FieldLabel>Valor total</FieldLabel>
                  <CurrencyInput
                    value={form.total}
                    onValueChange={form.setTotal}
                    disabled={form.isEditing}
                  />
                </Field>

                <Field>
                  <FieldLabel>Nº de parcelas</FieldLabel>
                  <IntegerInput
                    value={form.installmentsCount}
                    onValueChange={form.setInstallmentsCount}
                    disabled={form.isEditing}
                  />
                </Field>

                <Field>
                  <FieldLabel>Vencimento da 1ª parcela</FieldLabel>
                  <Input
                    type="date"
                    value={form.firstDueDate}
                    onChange={(event) => form.setFirstDueDate(event.target.value)}
                    disabled={form.isEditing}
                  />
                </Field>
              </div>

              {form.isEditing && (
                <p className="text-sm text-muted-foreground">
                  As parcelas não podem ser alteradas após a criação.
                </p>
              )}

              {form.previewInstallments.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nº</TableHead>
                      <TableHead>Vencimento</TableHead>
                      <TableHead>Forma</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                      <TableHead className="text-right">Líquido</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {form.previewInstallments.map((installment) => (
                      <TableRow key={installment.number}>
                        <TableCell>{installment.number}</TableCell>
                        <TableCell>
                          {formatDate(`${installment.dueDate}T00:00:00`)}
                        </TableCell>
                        <TableCell>
                          {RECEIVABLE_KIND_LABELS[installment.kind]}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(installment.amount)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(installment.netAmount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={handleCancel}>
              Cancelar
            </Button>
            <Button
              disabled={form.submitting}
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
