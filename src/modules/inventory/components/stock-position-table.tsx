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
    <>
      <div className="hidden xl:block">
        <Table
          className="[&_th]:px-2 [&_td]:px-2"
          containerClassName="md:max-h-[calc(60vh_-_130px)]"
        >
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
                <TableCell className="max-w-48">
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">
                      {position.productName}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {position.productCode}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="max-w-40">
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate">{position.sku}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {position.attributes}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="max-w-40">
                  <span className="block truncate">{position.locationName}</span>
                </TableCell>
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
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Ações"
                          />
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
      </div>

      <ul className="flex flex-col gap-2 xl:hidden">
        {items.map((position) => (
          <li
            key={position.id}
            className="flex flex-col gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate font-medium">
                  {position.productName}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {position.productCode}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {position.sku}
                  {position.attributes ? ` · ${position.attributes}` : ""}
                </span>
              </div>
              <PositionStatusBadge
                belowMinimum={position.belowMinimum}
                quantity={position.quantity}
              />
            </div>

            <div className="flex items-center gap-2 text-sm">
              <span className="text-xs text-muted-foreground">Local</span>
              <span className="font-medium">{position.locationName}</span>
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-border/60 pt-3 text-sm">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Saldo</span>
                <span className="truncate font-medium">
                  {formatQuantity(position.quantity)}
                </span>
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Disponível</span>
                <span className="truncate font-medium">
                  {formatQuantity(position.availableQuantity)}
                </span>
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Reservado</span>
                <span className="truncate font-medium">
                  {formatQuantity(position.reservedQuantity)}
                </span>
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Custo médio</span>
                <span className="truncate font-medium">
                  {formatCurrency(position.averageCost)}
                </span>
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Valor total</span>
                <span className="truncate font-medium">
                  {formatCurrency(position.totalValue)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-border/60 pt-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => onMove(position)}
              >
                <PackagePlusIcon data-icon="inline-start" />
                Movimentar
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => onTransfer(position)}
              >
                <MoveRightIcon data-icon="inline-start" />
                Transferir
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="flex-1"
                onClick={() => onHistory(position)}
              >
                <HistoryIcon data-icon="inline-start" />
                Histórico
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
