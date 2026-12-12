import * as React from "react"

import { formatPercent } from "@/lib/format"
import { useTaxes } from "@/modules/pricing/hooks/use-taxes"
import { SetTaxActiveUseCase } from "@/modules/pricing/use-cases/set-tax-active"
import { TaxDialog } from "@/modules/pricing/components/tax-dialog"
import type { Tax } from "@/modules/pricing/schemas/tax"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { PencilIcon, PercentIcon, PlusIcon, PowerIcon, PowerOffIcon } from "lucide-react"

function ToggleTaxActiveAction({
  tax,
  onChanged,
}: {
  tax: Tax
  onChanged: () => void
}) {
  const setTaxActiveUseCase = React.useMemo(() => new SetTaxActiveUseCase(), [])
  const [pending, setPending] = React.useState(false)

  const handleToggle = async () => {
    setPending(true)
    const result = await setTaxActiveUseCase.execute(tax.id, !tax.isActive)
    setPending(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: tax.isActive ? "Imposto desativado." : "Imposto ativado.",
      type: "success",
    })
    onChanged()
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={tax.isActive ? "Desativar" : "Ativar"}
      disabled={pending}
      onClick={() => void handleToggle()}
    >
      {tax.isActive ? <PowerOffIcon /> : <PowerIcon />}
    </Button>
  )
}

export function TaxesTab() {
  const { taxes, loading, reload } = useTaxes()
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Tax | null>(null)

  const handleNew = () => {
    setEditing(null)
    setDialogOpen(true)
  }

  const handleEdit = (tax: Tax) => {
    setEditing(tax)
    setDialogOpen(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={handleNew}>
          <PlusIcon data-icon="inline-start" />
          Novo imposto
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : taxes.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PercentIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhum imposto cadastrado</EmptyTitle>
            <EmptyDescription>
              Cadastre impostos e taxas percentuais para vincular às variações.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Alíquota</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {taxes.map((tax) => (
              <TableRow key={tax.id}>
                <TableCell className="font-medium">{tax.name}</TableCell>
                <TableCell>{tax.kind ?? "—"}</TableCell>
                <TableCell>{formatPercent(tax.rate)}</TableCell>
                <TableCell>
                  {tax.isActive ? (
                    <Badge variant="success">Ativo</Badge>
                  ) : (
                    <Badge variant="secondary">Inativo</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Editar"
                      onClick={() => handleEdit(tax)}
                    >
                      <PencilIcon />
                    </Button>
                    <ToggleTaxActiveAction tax={tax} onChanged={reload} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <TaxDialog
        editing={editing}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSaved={reload}
      />
    </div>
  )
}
