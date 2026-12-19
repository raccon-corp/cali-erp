import * as React from "react"

import { formatCpfCnpj } from "@/lib/document"
import { formatDate } from "@/lib/format"
import type { Supplier } from "@/modules/purchases/schemas/supplier"
import { SetSupplierActiveUseCase } from "@/modules/purchases/use-cases/set-supplier-active"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { EyeIcon, PencilIcon, PowerIcon, PowerOffIcon } from "lucide-react"

type SupplierTableProps = {
  items: Supplier[]
  onEdit: (id: string) => void
  onChanged: () => void
}

function ToggleActiveAction({
  supplier,
  onChanged,
}: {
  supplier: Supplier
  onChanged: () => void
}) {
  const toggleUseCase = React.useMemo(
    () => new SetSupplierActiveUseCase(),
    [],
  )
  const [pending, setPending] = React.useState(false)

  const handleToggle = async () => {
    setPending(true)

    const result = await toggleUseCase.execute(supplier.id, !supplier.isActive)

    setPending(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: supplier.isActive
        ? "Fornecedor desativado."
        : "Fornecedor ativado.",
      type: "success",
    })
    onChanged()
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      disabled={pending}
      aria-label={supplier.isActive ? "Desativar" : "Ativar"}
      onClick={() => void handleToggle()}
    >
      {supplier.isActive ? <PowerOffIcon /> : <PowerIcon />}
    </Button>
  )
}

export function SupplierTable({
  items,
  onEdit,
  onChanged,
}: SupplierTableProps) {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Razão social</TableHead>
              <TableHead>Nome fantasia</TableHead>
              <TableHead>Documento</TableHead>
              <TableHead>Contato</TableHead>
              <TableHead>Prazo (dias)</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((supplier) => (
              <TableRow key={supplier.id}>
                <TableCell className="font-medium">
                  {supplier.legalName}
                </TableCell>
                <TableCell>{supplier.tradeName ?? "—"}</TableCell>
                <TableCell>
                  {supplier.document ? formatCpfCnpj(supplier.document) : "—"}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span>{supplier.contactName ?? "—"}</span>
                    {supplier.phone && (
                      <span className="text-xs text-muted-foreground">
                        {supplier.phone}
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>{supplier.paymentTermsDays}</TableCell>
                <TableCell>
                  {supplier.isActive ? (
                    <Badge variant="success">Ativo</Badge>
                  ) : (
                    <Badge variant="secondary">Inativo</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Editar"
                      onClick={() => onEdit(supplier.id)}
                    >
                      <PencilIcon />
                    </Button>
                    <ToggleActiveAction
                      supplier={supplier}
                      onChanged={onChanged}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-2 md:hidden">
        {items.map((supplier) => (
          <li
            key={supplier.id}
            className="flex flex-col gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate font-medium">
                  {supplier.legalName}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {supplier.tradeName ?? supplier.document ?? "—"}
                </span>
              </div>
              {supplier.isActive ? (
                <Badge variant="success">Ativo</Badge>
              ) : (
                <Badge variant="secondary">Inativo</Badge>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-sm">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Cadastro</span>
                <span className="truncate font-medium">
                  {formatDate(supplier.createdAt)}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Prazo</span>
                <span className="truncate font-medium">
                  {supplier.paymentTermsDays} dias
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(supplier.id)}
              >
                <EyeIcon data-icon="inline-start" />
                Editar
              </Button>
              <ToggleActiveAction supplier={supplier} onChanged={onChanged} />
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
