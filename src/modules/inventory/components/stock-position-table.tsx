import { formatCurrency, formatQuantity } from "@/lib/format"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PositionStatusBadge } from "@/modules/inventory/components/stock-badges"
import type { StockPosition } from "@/modules/inventory/schemas/stock-position"
import { HistoryIcon, MoveRightIcon, MoreHorizontalIcon, PackagePlusIcon } from "lucide-react"

type StockPositionTableProps = {
  items: StockPosition[]
  onMove: (position: StockPosition) => void
  onHistory: (position: StockPosition) => void
  onTransfer: (position: StockPosition) => void
}

export function StockPositionTable({
  items,
  onMove,
  onHistory,
  onTransfer,
}: StockPositionTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Produto</TableHead>
          <TableHead>Variação</TableHead>
          <TableHead>Local</TableHead>
          <TableHead className="text-right">Saldo</TableHead>
          <TableHead className="text-right">Reservado</TableHead>
          <TableHead className="text-right">Disponível</TableHead>
          <TableHead className="text-right">Custo médio</TableHead>
          <TableHead className="text-right">Valor total</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((position) => (
          <TableRow key={position.id}>
            <TableCell>
              <div className="flex flex-col">
                <span className="font-medium">{position.productName}</span>
                <span className="text-xs text-muted-foreground">
                  {position.productCode}
                </span>
              </div>
            </TableCell>
            <TableCell>
              <div className="flex flex-col">
                <span>{position.sku}</span>
                <span className="text-xs text-muted-foreground">
                  {position.attributes}
                </span>
              </div>
            </TableCell>
            <TableCell>{position.locationName}</TableCell>
            <TableCell className="text-right">
              {formatQuantity(position.quantity)}
            </TableCell>
            <TableCell className="text-right">
              {formatQuantity(position.reservedQuantity)}
            </TableCell>
            <TableCell className="text-right">
              {formatQuantity(position.availableQuantity)}
            </TableCell>
            <TableCell className="text-right">
              {formatCurrency(position.averageCost)}
            </TableCell>
            <TableCell className="text-right">
              {formatCurrency(position.totalValue)}
            </TableCell>
            <TableCell>
              <PositionStatusBadge
                belowMinimum={position.belowMinimum}
                quantity={position.quantity}
              />
            </TableCell>
            <TableCell>
              <div className="flex justify-end">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button variant="ghost" size="icon-sm" aria-label="Ações" />
                    }
                  >
                    <MoreHorizontalIcon />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => onMove(position)}>
                      <PackagePlusIcon />
                      Movimentar
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onTransfer(position)}>
                      <MoveRightIcon />
                      Transferir
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onHistory(position)}>
                      <HistoryIcon />
                      Histórico
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
