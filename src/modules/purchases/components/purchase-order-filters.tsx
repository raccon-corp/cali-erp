import * as React from "react"

import type { Supplier } from "@/modules/purchases/schemas/supplier"
import type { PurchaseOrderStatusFilter } from "@/modules/purchases/hooks/use-purchase-orders"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const ALL = "__all__"

const STATUS_LABELS: Record<PurchaseOrderStatusFilter, string> = {
  all: "Todos",
  draft: "Rascunho",
  ordered: "Confirmado",
  partially_received: "Receb. parcial",
  received: "Recebido",
  cancelled: "Cancelado",
}

const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({
  value: value as PurchaseOrderStatusFilter,
  label,
}))

type PurchaseOrderFiltersBarProps = {
  status: PurchaseOrderStatusFilter
  supplierId: string | null
  fromDate: string | null
  toDate: string | null
  suppliers: Supplier[]
  onStatusChange: (value: PurchaseOrderStatusFilter) => void
  onSupplierChange: (value: string | null) => void
  onFromDateChange: (value: string | null) => void
  onToDateChange: (value: string | null) => void
}

export function PurchaseOrderFiltersBar({
  status,
  supplierId,
  fromDate,
  toDate,
  suppliers,
  onStatusChange,
  onSupplierChange,
  onFromDateChange,
  onToDateChange,
}: PurchaseOrderFiltersBarProps) {
  const supplierItems = React.useMemo<Record<string, string>>(() => {
    const items: Record<string, string> = { [ALL]: "Todos" }
    for (const supplier of suppliers) {
      items[supplier.id] = supplier.tradeName ?? supplier.legalName
    }
    return items
  }, [suppliers])

  return (
    <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2 lg:grid-cols-4">
      <Field>
        <FieldLabel>Status</FieldLabel>
        <Select
          items={STATUS_LABELS}
          value={status}
          onValueChange={(value) =>
            onStatusChange((value ?? "all") as PurchaseOrderStatusFilter)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      <Field>
        <FieldLabel>Fornecedor</FieldLabel>
        <Select
          items={supplierItems}
          value={supplierId ?? ALL}
          onValueChange={(value) =>
            onSupplierChange(value && value !== ALL ? value : null)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value={ALL}>Todos</SelectItem>
              {suppliers.map((supplier) => (
                <SelectItem key={supplier.id} value={supplier.id}>
                  {supplier.tradeName ?? supplier.legalName}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      <Field>
        <FieldLabel>De</FieldLabel>
        <Input
          type="date"
          value={fromDate ?? ""}
          onChange={(event) =>
            onFromDateChange(event.target.value || null)
          }
        />
      </Field>

      <Field>
        <FieldLabel>Até</FieldLabel>
        <Input
          type="date"
          value={toDate ?? ""}
          onChange={(event) => onToDateChange(event.target.value || null)}
        />
      </Field>
    </div>
  )
}
