import { formatCurrency, formatDateTime } from "@/lib/format"
import type { PurchaseReceiptListItem } from "@/modules/purchases/schemas/purchase-receipt"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type ReceiptTableProps = {
  items: PurchaseReceiptListItem[]
}

export function ReceiptTable({ items }: ReceiptTableProps) {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código</TableHead>
              <TableHead>Pedido</TableHead>
              <TableHead>Fornecedor</TableHead>
              <TableHead>Nota</TableHead>
              <TableHead>Recebido em</TableHead>
              <TableHead>Itens</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((receipt) => (
              <TableRow key={receipt.id}>
                <TableCell className="font-medium">{receipt.code}</TableCell>
                <TableCell>{receipt.orderCode}</TableCell>
                <TableCell>{receipt.supplierName}</TableCell>
                <TableCell>{receipt.invoiceNumber ?? "—"}</TableCell>
                <TableCell>{formatDateTime(receipt.receivedAt)}</TableCell>
                <TableCell>{receipt.itemsCount}</TableCell>
                <TableCell className="text-right font-medium text-primary">
                  {formatCurrency(receipt.total)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-2 md:hidden">
        {items.map((receipt) => (
          <li
            key={receipt.id}
            className="flex flex-col gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate font-medium">{receipt.code}</span>
                <span className="truncate text-xs text-muted-foreground">
                  Pedido {receipt.orderCode} · {receipt.supplierName}
                </span>
              </div>
              <span className="shrink-0 font-medium text-primary">
                {formatCurrency(receipt.total)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-sm">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Recebido em</span>
                <span className="truncate font-medium">
                  {formatDateTime(receipt.receivedAt)}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Nota</span>
                <span className="truncate font-medium">
                  {receipt.invoiceNumber ?? "—"}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
