import * as React from "react"

import { formatDate } from "@/lib/format"
import { SetCustomerActiveUseCase } from "@/modules/customers/use-cases/set-customer-active"
import type { CustomerListItem } from "@/modules/customers/schemas/customer"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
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
import {
  Building2Icon,
  EyeIcon,
  PencilIcon,
  PowerIcon,
  PowerOffIcon,
  UserIcon,
} from "lucide-react"

type CustomerTableProps = {
  items: CustomerListItem[]
  onView: (id: string) => void
  onEdit: (id: string) => void
  onChanged: () => void
}

function TypeBadge({ type }: { type: "person" | "company" }) {
  if (type === "company") {
    return (
      <Badge variant="info">
        <Building2Icon data-icon="inline-start" />
        Empresa
      </Badge>
    )
  }

  return (
    <Badge variant="secondary">
      <UserIcon data-icon="inline-start" />
        Pessoa física
    </Badge>
  )
}

function ToggleActiveAction({
  customer,
  onChanged,
}: {
  customer: CustomerListItem
  onChanged: () => void
}) {
  const useCase = React.useMemo(() => new SetCustomerActiveUseCase(), [])
  const [pending, setPending] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  const handleToggle = async () => {
    setPending(true)
    const result = await useCase.execute(customer.id, !customer.isActive)
    setPending(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: customer.isActive ? "Cliente desativado." : "Cliente ativado.",
      type: "success",
    })
    setOpen(false)
    onChanged()
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={customer.isActive ? "Desativar" : "Ativar"}
          />
        }
      >
        {customer.isActive ? <PowerOffIcon /> : <PowerIcon />}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {customer.isActive ? "Desativar cliente" : "Ativar cliente"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {customer.isActive
              ? `Deseja desativar o cliente "${customer.name}"?`
              : `Deseja ativar o cliente "${customer.name}"?`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant={customer.isActive ? "destructive" : "default"}
            disabled={pending}
            onClick={() => void handleToggle()}
          >
            {pending ? "Aguarde…" : "Confirmar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function CustomerTable({
  items,
  onView,
  onEdit,
  onChanged,
}: CustomerTableProps) {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Documento</TableHead>
              <TableHead>Contato</TableHead>
              <TableHead>Segmentos</TableHead>
              <TableHead>Cadastro</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{customer.name}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {customer.code}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <TypeBadge type={customer.type} />
                </TableCell>
                <TableCell>{customer.document ?? "—"}</TableCell>
                <TableCell>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate">{customer.phone ?? customer.mobile ?? "—"}</span>
                    {customer.email && (
                      <span className="truncate text-xs text-muted-foreground">
                        {customer.email}
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex max-w-52 flex-wrap gap-1">
                    {customer.segments.length === 0 ? (
                      <span className="text-muted-foreground">—</span>
                    ) : (
                      customer.segments.map((segment) => (
                        <Badge key={segment.id} variant="outline">
                          {segment.name}
                        </Badge>
                      ))
                    )}
                  </div>
                </TableCell>
                <TableCell>{formatDate(customer.createdAt)}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Ver"
                      onClick={() => onView(customer.id)}
                    >
                      <EyeIcon />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Editar"
                      onClick={() => onEdit(customer.id)}
                    >
                      <PencilIcon />
                    </Button>
                    <ToggleActiveAction customer={customer} onChanged={onChanged} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-2 md:hidden">
        {items.map((customer) => (
          <li
            key={customer.id}
            className="flex flex-col gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate font-medium">{customer.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {customer.code}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {customer.document ?? customer.phone ?? "—"}
                </span>
              </div>
              <TypeBadge type={customer.type} />
            </div>
            <div className="flex items-center justify-end gap-1 border-t border-border/60 pt-2">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Ver"
                onClick={() => onView(customer.id)}
              >
                <EyeIcon />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Editar"
                onClick={() => onEdit(customer.id)}
              >
                <PencilIcon />
              </Button>
              <ToggleActiveAction customer={customer} onChanged={onChanged} />
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
