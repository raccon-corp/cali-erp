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
import { usePayableForm } from "@/modules/finance/hooks/use-payable-form"
import { formatCurrency, formatDate } from "@/lib/format"
import { ArrowLeftIcon } from "lucide-react"

export function PayableFormPage() {
  const { payableId } = useParams<{ payableId: string }>()
  const navigate = useNavigate()
  const form = usePayableForm(payableId)
  const { suppliers } = useFinanceLookups()
  const { categories } = useFinancialCategories()

  const handleCancel = () => {
    if (payableId) {
      navigate(`/financeiro/contas-a-pagar/${payableId}`)
      return
    }

    navigate("/financeiro/contas-a-pagar")
  }

  const handleSubmit = async () => {
    const result = await form.submit()

    if (result.error) {
      return
    }

    toast.add({
      title: "Sucesso",
      description: form.isEditing
        ? "Conta a pagar atualizada."
        : "Conta a pagar criada.",
      type: "success",
    })
    navigate(`/financeiro/contas-a-pagar/${result.data.id}`)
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
          {form.isEditing ? "Editar conta a pagar" : "Nova conta a pagar"}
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
                  <FieldLabel>Fornecedor</FieldLabel>
                  <Select
                    items={Object.fromEntries(
                      suppliers.map((supplier) => [supplier.id, supplier.name]),
                    )}
                    value={form.supplierId ?? undefined}
                    onValueChange={(value) => form.setSupplierId(value ?? null)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {suppliers.map((supplier) => (
                          <SelectItem key={supplier.id} value={supplier.id}>
                            {supplier.name}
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
              <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-3">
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
                      <TableHead className="text-right">Valor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {form.previewInstallments.map((installment) => (
                      <TableRow key={installment.number}>
                        <TableCell>{installment.number}</TableCell>
                        <TableCell>
                          {formatDate(`${installment.dueDate}T00:00:00`)}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(installment.amount)}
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
