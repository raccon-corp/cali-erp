import * as React from "react"

import type { InventoryCountStatusFilter } from "@/modules/inventory-counts/hooks/use-inventory-counts"
import type { StockLocation } from "@/modules/inventory/schemas/stock-location"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const ALL = "__all__"

const STATUS_LABELS: Record<InventoryCountStatusFilter, string> = {
  all: "Todos",
  draft: "Rascunho",
  counting: "Contando",
  review: "Revisão",
  approved: "Aprovado",
  cancelled: "Cancelado",
}

type InventoryCountFiltersBarProps = {
  status: InventoryCountStatusFilter
  locationId: string | null
  locations: StockLocation[]
  onStatusChange: (value: InventoryCountStatusFilter) => void
  onLocationChange: (value: string | null) => void
}

export function InventoryCountFiltersBar({
  status,
  locationId,
  locations,
  onStatusChange,
  onLocationChange,
}: InventoryCountFiltersBarProps) {
  const locationItems = React.useMemo<Record<string, string>>(() => {
    const items: Record<string, string> = { [ALL]: "Todos" }
    for (const location of locations) {
      items[location.id] = location.name
    }
    return items
  }, [locations])

  return (
    <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2">
      <Field>
        <FieldLabel>Status</FieldLabel>
        <Select
          items={STATUS_LABELS}
          value={status}
          onValueChange={(value) =>
            onStatusChange((value ?? "all") as InventoryCountStatusFilter)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      <Field>
        <FieldLabel>Local</FieldLabel>
        <Select
          items={locationItems}
          value={locationId ?? ALL}
          onValueChange={(value) =>
            onLocationChange(value && value !== ALL ? value : null)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value={ALL}>Todos</SelectItem>
              {locations.map((location) => (
                <SelectItem key={location.id} value={location.id}>
                  {location.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
    </div>
  )
}
