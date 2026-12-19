import { formatCurrency, formatDate, formatQuantity } from "@/lib/format"
import type { PurchaseOrderListItem } from "@/modules/purchases/schemas/purchase-order"
import { PurchaseStatusBadge } from "@/modules/purchases/components/purchase-status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { EyeIcon } from "lucide-react"

type PurchaseOrderTableProps = {
  items: PurchaseOrderListItem[]
  onView: (id: string) => void
}

export function PurchaseOrderTable({ items, onView }: PurchaseOrderTableProps) {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código</TableHead>
              <TableHead>Fornecedor</TableHead>
              <TableHead>Emissão</TableHead>
              <TableHead>Previsão</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">{order.code}</TableCell>
                <TableCell>{order.supplierName}</TableCell>
                <TableCell>{formatDate(order.orderDate)}</TableCell>
                <TableCell>
                  {order.expectedDate ? formatDate(order.expectedDate) : "—"}
                </TableCell>
                <TableCell className="text-right font-medium text-primary">
                  {formatCurrency(order.total)}
                </TableCell>
                <TableCell>
                  <PurchaseStatusBadge status={order.status} />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Ver"
                    onClick={() => onView(order.id)}
                  >
                    <EyeIcon />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-2 md:hidden">
        {items.map((order) => (
          <li
            key={order.id}
            className="flex flex-col gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate font-medium">{order.code}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {order.supplierName}
                </span>
              </div>
              <PurchaseStatusBadge status={order.status} />
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-border/60 pt-3 text-sm">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Total</span>
                <span className="truncate font-medium text-primary">
                  {formatCurrency(order.total)}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Itens</span>
                <span className="truncate font-medium">
                  {formatQuantity(order.itemsCount)}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Recebido</span>
                <span className="truncate font-medium">
                  {formatQuantity(order.receivedQuantity)}/
                  {formatQuantity(order.orderedQuantity)}
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onView(order.id)}
              >
                Ver detalhes
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
