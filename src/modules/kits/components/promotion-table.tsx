import * as React from "react"

import { formatDate, formatPercent } from "@/lib/format"
import { formatCurrency } from "@/lib/format"
import { SetPromotionActiveUseCase } from "@/modules/kits/use-cases/set-promotion-active"
import type { PromotionListItem } from "@/modules/kits/schemas/promotion"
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
import { PencilIcon, PowerIcon, PowerOffIcon } from "lucide-react"

const KIND_LABELS: Record<string, string> = {
  quantity_discount: "Desconto por quantidade",
  combo: "Combo",
  buy_x_get_y: "Leve X, pague Y",
}

type PromotionTableProps = {
  items: PromotionListItem[]
  onEdit: (id: string) => void
  onChanged: () => void
}

function DiscountBadge({
  discountType,
  value,
}: {
  discountType: "percentage" | "value"
  value: number
}) {
  const label =
    discountType === "percentage" ? formatPercent(value) : formatCurrency(value)

  return <Badge variant="info">{label}</Badge>
}

function ToggleActiveAction({
  promotion,
  onChanged,
}: {
  promotion: PromotionListItem
  onChanged: () => void
}) {
  const useCase = React.useMemo(() => new SetPromotionActiveUseCase(), [])
  const [pending, setPending] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  const handleToggle = async () => {
    setPending(true)
    const result = await useCase.execute(promotion.id, !promotion.isActive)
    setPending(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: promotion.isActive ? "Promoção desativada." : "Promoção ativada.",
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
            aria-label={promotion.isActive ? "Desativar" : "Ativar"}
          />
        }
      >
        {promotion.isActive ? <PowerOffIcon /> : <PowerIcon />}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {promotion.isActive ? "Desativar promoção" : "Ativar promoção"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {promotion.isActive
              ? `Deseja desativar a promoção "${promotion.name}"?`
              : `Deseja ativar a promoção "${promotion.name}"?`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant={promotion.isActive ? "destructive" : "default"}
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

export function PromotionTable({ items, onEdit, onChanged }: PromotionTableProps) {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Promoção</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Desconto</TableHead>
              <TableHead>Vigência</TableHead>
              <TableHead>Usos</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((promotion) => (
              <TableRow key={promotion.id}>
                <TableCell>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{promotion.name}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {promotion.code} · {KIND_LABELS[promotion.kind]}
                    </span>
                  </div>
                </TableCell>
                <TableCell>{KIND_LABELS[promotion.kind] ?? promotion.kind}</TableCell>
                <TableCell>
                  <DiscountBadge
                    discountType={promotion.discountType}
                    value={promotion.value}
                  />
                </TableCell>
                <TableCell>
                  <div className="flex min-w-0 flex-col text-xs">
                    <span>
                      {promotion.startsAt ? formatDate(promotion.startsAt) : "—"}
                    </span>
                    <span className="text-muted-foreground">
                      {promotion.endsAt ? formatDate(promotion.endsAt) : "Sem fim"}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  {promotion.maxUses != null
                    ? `${promotion.usageCount}/${promotion.maxUses}`
                    : String(promotion.usageCount)}
                </TableCell>
                <TableCell>
                  {promotion.isActive ? (
                    <Badge variant="success">Ativa</Badge>
                  ) : (
                    <Badge variant="secondary">Inativa</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Editar"
                      onClick={() => onEdit(promotion.id)}
                    >
                      <PencilIcon />
                    </Button>
                    <ToggleActiveAction
                      promotion={promotion}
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
        {items.map((promotion) => (
          <li
            key={promotion.id}
            className="flex flex-col gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate font-medium">{promotion.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {promotion.code} · {KIND_LABELS[promotion.kind]}
                </span>
              </div>
              <DiscountBadge
                discountType={promotion.discountType}
                value={promotion.value}
              />
            </div>
            <div className="flex items-center justify-between border-t border-border/60 pt-2">
              {promotion.isActive ? (
                <Badge variant="success">Ativa</Badge>
              ) : (
                <Badge variant="secondary">Inativa</Badge>
              )}
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Editar"
                  onClick={() => onEdit(promotion.id)}
                >
                  <PencilIcon />
                </Button>
                <ToggleActiveAction
                  promotion={promotion}
                  onChanged={onChanged}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
