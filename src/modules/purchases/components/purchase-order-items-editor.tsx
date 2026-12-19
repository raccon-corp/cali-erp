import { formatCurrency } from "@/lib/format"
import { parseDecimalInput } from "@/lib/parse-decimal"
import { roundMoney } from "@/lib/money"
import type { PurchaseOrderFormItem } from "@/modules/purchases/hooks/use-purchase-order-form"
import { Button } from "@/components/ui/button"
import { CurrencyInput } from "@/components/ui/currency-input"
import { DecimalInput } from "@/components/ui/decimal-input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PlusIcon, TrashIcon } from "lucide-react"

type PurchaseOrderItemsEditorProps = {
  items: PurchaseOrderFormItem[]
  onAddClick: () => void
  onRemove: (clientId: string) => void
  onUpdate: <K extends keyof PurchaseOrderFormItem>(
    clientId: string,
    key: K,
    value: PurchaseOrderFormItem[K],
  ) => void
}

function itemTotal(item: PurchaseOrderFormItem): number {
  const quantity = parseDecimalInput(item.quantity)
  const unitCost = parseDecimalInput(item.unitCost)
  const discount = parseDecimalInput(item.discountAmount)
  return roundMoney(quantity * unitCost - discount)
}

export function PurchaseOrderItemsEditor({
  items,
  onAddClick,
  onRemove,
  onUpdate,
}: PurchaseOrderItemsEditorProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <Button type="button" variant="outline" onClick={onAddClick}>
          <PlusIcon data-icon="inline-start" />
          Adicionar item
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl bg-muted/50 p-4 text-center text-sm text-muted-foreground">
          Nenhum item adicionado. Busque uma variação para incluir.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <Table containerClassName="md:max-h-none">
            <TableHeader>
              <TableRow>
                <TableHead>Produto</TableHead>
                <TableHead className="text-right">Qtd.</TableHead>
                <TableHead className="text-right">Custo</TableHead>
                <TableHead className="text-right">Desconto</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.clientId}>
                  <TableCell>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate font-medium">
                        {item.productName}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {item.productCode} · {item.sku}
                        {item.attributes !== "—" ? ` · ${item.attributes}` : ""}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="w-28 text-right">
                    <DecimalInput
                      value={item.quantity}
                      onValueChange={(value) =>
                        onUpdate(item.clientId, "quantity", value)
                      }
                      maxDecimals={3}
                      placeholder="0"
                      className="text-right"
                    />
                  </TableCell>
                  <TableCell className="w-32 text-right">
                    <CurrencyInput
                      value={item.unitCost}
                      onValueChange={(value) =>
                        onUpdate(item.clientId, "unitCost", value)
                      }
                      placeholder="0"
                    />
                  </TableCell>
                  <TableCell className="w-32 text-right">
                    <CurrencyInput
                      value={item.discountAmount}
                      onValueChange={(value) =>
                        onUpdate(item.clientId, "discountAmount", value)
                      }
                      placeholder="0"
                    />
                  </TableCell>
                  <TableCell className="text-right font-medium text-primary">
                    {formatCurrency(itemTotal(item))}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Remover"
                      onClick={() => onRemove(item.clientId)}
                    >
                      <TrashIcon />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
