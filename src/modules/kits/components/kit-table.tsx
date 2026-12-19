import * as React from "react"

import { formatCurrency, formatQuantity } from "@/lib/format"
import { SetKitActiveUseCase } from "@/modules/kits/use-cases/set-kit-active"
import type { KitListItem } from "@/modules/kits/schemas/kit"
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
  EyeIcon,
  PencilIcon,
  PowerIcon,
  PowerOffIcon,
} from "lucide-react"

type KitTableProps = {
  items: KitListItem[]
  onView: (id: string) => void
  onEdit: (id: string) => void
  onChanged: () => void
}

function ToggleActiveAction({
  kit,
  onChanged,
}: {
  kit: KitListItem
  onChanged: () => void
}) {
  const useCase = React.useMemo(() => new SetKitActiveUseCase(), [])
  const [pending, setPending] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  const handleToggle = async () => {
    setPending(true)
    const result = await useCase.execute(kit.id, !kit.isActive)
    setPending(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: kit.isActive ? "Kit desativado." : "Kit ativado.",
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
            aria-label={kit.isActive ? "Desativar" : "Ativar"}
          />
        }
      >
        {kit.isActive ? <PowerOffIcon /> : <PowerIcon />}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {kit.isActive ? "Desativar kit" : "Ativar kit"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {kit.isActive
              ? `Deseja desativar o kit "${kit.name}"?`
              : `Deseja ativar o kit "${kit.name}"?`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant={kit.isActive ? "destructive" : "default"}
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

export function KitTable({ items, onView, onEdit, onChanged }: KitTableProps) {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kit</TableHead>
              <TableHead>Componentes</TableHead>
              <TableHead>Custo</TableHead>
              <TableHead>Preço</TableHead>
              <TableHead>Disponível</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((kit) => (
              <TableRow key={kit.id}>
                <TableCell>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{kit.name}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {kit.code}
                    </span>
                  </div>
                </TableCell>
                <TableCell>{formatQuantity(kit.itemsCount)}</TableCell>
                <TableCell>{formatCurrency(kit.totalCost)}</TableCell>
                <TableCell className="font-medium text-primary">
                  {formatCurrency(kit.salePrice)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span>{formatQuantity(kit.availableQuantity)}</span>
                    {kit.availableQuantity === 0 && (
                      <Badge variant="warning">Sem estoque</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {kit.isActive ? (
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
                      aria-label="Ver"
                      onClick={() => onView(kit.id)}
                    >
                      <EyeIcon />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Editar"
                      onClick={() => onEdit(kit.id)}
                    >
                      <PencilIcon />
                    </Button>
                    <ToggleActiveAction kit={kit} onChanged={onChanged} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-2 md:hidden">
        {items.map((kit) => (
          <li
            key={kit.id}
            className="flex flex-col gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate font-medium">{kit.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {kit.code}
                </span>
              </div>
              {kit.isActive ? (
                <Badge variant="success">Ativo</Badge>
              ) : (
                <Badge variant="secondary">Inativo</Badge>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2 border-t border-border/60 pt-3 text-sm">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Preço</span>
                <span className="truncate font-medium text-primary">
                  {formatCurrency(kit.salePrice)}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Custo</span>
                <span className="truncate font-medium">
                  {formatCurrency(kit.totalCost)}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Disponível</span>
                <span className="truncate font-medium">
                  {formatQuantity(kit.availableQuantity)}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-end gap-1 border-t border-border/60 pt-2">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Ver"
                onClick={() => onView(kit.id)}
              >
                <EyeIcon />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Editar"
                onClick={() => onEdit(kit.id)}
              >
                <PencilIcon />
              </Button>
              <ToggleActiveAction kit={kit} onChanged={onChanged} />
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
