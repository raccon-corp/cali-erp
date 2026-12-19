import { formatCurrency, formatDateTime, formatQuantity } from "@/lib/format"
import type { SaleListItem } from "@/modules/sales/schemas/sale"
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
import { EyeIcon, PrinterIcon } from "lucide-react"

const STATUS_LABELS: Record<string, string> = {
  draft: "Rascunho",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  returned: "Devolvida",
  partially_returned: "Devolução parcial",
}

export function SaleStatusBadge({ status }: { status: string }) {
  const variant =
    status === "confirmed"
      ? "success"
      : status === "cancelled"
        ? "destructive"
        : status === "returned" || status === "partially_returned"
          ? "warning"
          : "secondary"

  return <Badge variant={variant}>{STATUS_LABELS[status] ?? status}</Badge>
}

type SaleTableProps = {
  items: SaleListItem[]
  onView: (id: string) => void
  onPrint: (id: string) => void
}

export function SaleTable({ items, onView, onPrint }: SaleTableProps) {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Itens</TableHead>
              <TableHead>Pagamento</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Lucro</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((sale) => (
              <TableRow key={sale.id}>
                <TableCell className="font-medium">{sale.code}</TableCell>
                <TableCell>{formatDateTime(sale.saleDate)}</TableCell>
                <TableCell>{sale.customerName ?? "—"}</TableCell>
                <TableCell>{formatQuantity(sale.itemsCount)}</TableCell>
                <TableCell className="max-w-40 truncate">
                  {sale.paymentSummary}
                </TableCell>
                <TableCell className="font-medium text-primary">
                  {formatCurrency(sale.total)}
                </TableCell>
                <TableCell>{formatCurrency(sale.grossProfit)}</TableCell>
                <TableCell>
                  <SaleStatusBadge status={sale.status} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Ver"
                      onClick={() => onView(sale.id)}
                    >
                      <EyeIcon />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Imprimir"
                      onClick={() => onPrint(sale.id)}
                    >
                      <PrinterIcon />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-2 md:hidden">
        {items.map((sale) => (
          <li
            key={sale.id}
            className="flex flex-col gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate font-medium">{sale.code}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {formatDateTime(sale.saleDate)}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {sale.customerName ?? "—"}
                </span>
              </div>
              <SaleStatusBadge status={sale.status} />
            </div>
            <div className="flex items-center justify-between border-t border-border/60 pt-2">
              <span className="font-medium text-primary">
                {formatCurrency(sale.total)}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Ver"
                  onClick={() => onView(sale.id)}
                >
                  <EyeIcon />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Imprimir"
                  onClick={() => onPrint(sale.id)}
                >
                  <PrinterIcon />
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
