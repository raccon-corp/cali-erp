import * as React from "react"

import { formatCurrency, formatQuantity } from "@/lib/format"
import type { KitFormItem } from "@/modules/kits/hooks/use-kit-form"
import { VariantPickerDialog } from "@/modules/inventory/components/variant-picker-dialog"
import { Button } from "@/components/ui/button"
import { DecimalInput } from "@/components/ui/decimal-input"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PackagePlusIcon, TrashIcon } from "lucide-react"

type KitItemsEditorProps = {
  items: KitFormItem[]
  onAdd: (variant: Parameters<React.ComponentProps<typeof VariantPickerDialog>["onSelect"]>[0]) => void
  onRemove: (key: string) => void
  onQuantityChange: (key: string, value: string) => void
}

export function KitItemsEditor({
  items,
  onAdd,
  onRemove,
  onQuantityChange,
}: KitItemsEditorProps) {
  const [pickerOpen, setPickerOpen] = React.useState(false)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button variant="outline" onClick={() => setPickerOpen(true)}>
          <PackagePlusIcon data-icon="inline-start" />
          Adicionar componente
        </Button>
      </div>

      {items.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PackagePlusIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhum componente</EmptyTitle>
            <EmptyDescription>
              Adicione produtos para compor o kit.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead>Quantidade</TableHead>
              <TableHead>Custo médio</TableHead>
              <TableHead>Estoque</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.key}>
                <TableCell>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{item.productName}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {item.productCode} · {item.sku}
                      {item.attributes !== "—" ? ` · ${item.attributes}` : ""}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="w-28">
                  <DecimalInput
                    value={item.quantityText}
                    onValueChange={(value) => onQuantityChange(item.key, value)}
                    maxDecimals={3}
                  />
                </TableCell>
                <TableCell>{formatCurrency(item.averageCost)}</TableCell>
                <TableCell>{formatQuantity(item.availableQuantity)}</TableCell>
                <TableCell>
                  <div className="flex justify-end">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Remover"
                      onClick={() => onRemove(item.key)}
                    >
                      <TrashIcon />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <VariantPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        locationId={null}
        onSelect={onAdd}
      />
    </div>
  )
}
