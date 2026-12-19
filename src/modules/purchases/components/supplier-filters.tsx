import type { SupplierListStatus } from "@/modules/purchases/hooks/use-suppliers"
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

const STATUS_LABELS: Record<SupplierListStatus, string> = {
  all: "Todos",
  active: "Ativos",
  inactive: "Inativos",
}

type SupplierFiltersBarProps = {
  search: string
  status: SupplierListStatus
  onSearchChange: (value: string) => void
  onStatusChange: (value: SupplierListStatus) => void
}

export function SupplierFiltersBar({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: SupplierFiltersBarProps) {
  return (
    <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2">
      <Field>
        <FieldLabel>Busca</FieldLabel>
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Razão social, nome fantasia ou documento"
        />
      </Field>

      <Field>
        <FieldLabel>Status</FieldLabel>
        <Select
          items={STATUS_LABELS}
          value={status}
          onValueChange={(value) =>
            onStatusChange((value ?? "all") as SupplierListStatus)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="active">Ativos</SelectItem>
              <SelectItem value="inactive">Inativos</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
    </div>
  )
}
