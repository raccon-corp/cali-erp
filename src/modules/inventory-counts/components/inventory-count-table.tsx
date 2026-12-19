import { formatDateTime, formatPercent } from "@/lib/format"
import type { InventoryCountListItem } from "@/modules/inventory-counts/schemas/inventory-count"
import { InventoryCountStatusBadge } from "@/modules/inventory-counts/components/inventory-count-status-badge"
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

type InventoryCountTableProps = {
  items: InventoryCountListItem[]
  onView: (id: string) => void
}

function progressPercent(item: InventoryCountListItem): number {
  if (item.itemsCount === 0) {
    return 0
  }
  return Math.round((item.countedCount / item.itemsCount) * 100)
}

export function InventoryCountTable({
  items,
  onView,
}: InventoryCountTableProps) {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código</TableHead>
              <TableHead>Local</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Progresso</TableHead>
              <TableHead>Criado em</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((count) => (
              <TableRow key={count.id}>
                <TableCell className="font-medium">{count.code}</TableCell>
                <TableCell>{count.locationName ?? "—"}</TableCell>
                <TableCell>
                  {count.type === "full" ? "Completo" : "Parcial"}
                </TableCell>
                <TableCell>
                  <span className="text-muted-foreground">
                    {count.countedCount}/{count.itemsCount} (
                    {formatPercent(progressPercent(count))})
                  </span>
                </TableCell>
                <TableCell>{formatDateTime(count.createdAt)}</TableCell>
                <TableCell>
                  <InventoryCountStatusBadge status={count.status} />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Ver"
                    onClick={() => onView(count.id)}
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
        {items.map((count) => (
          <li
            key={count.id}
            className="flex flex-col gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate font-medium">{count.code}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {count.locationName ?? "—"} ·{" "}
                  {count.type === "full" ? "Completo" : "Parcial"}
                </span>
              </div>
              <InventoryCountStatusBadge status={count.status} />
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-sm">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Progresso</span>
                <span className="truncate font-medium">
                  {count.countedCount}/{count.itemsCount} (
                  {formatPercent(progressPercent(count))})
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Criado em</span>
                <span className="truncate font-medium">
                  {formatDateTime(count.createdAt)}
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onView(count.id)}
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
