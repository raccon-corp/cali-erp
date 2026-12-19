import type { CustomerFilters } from "@/modules/customers/schemas/customer"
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

const TYPE_LABELS: Record<string, string> = {
  all: "Todos",
  person: "Pessoa física",
  company: "Empresa",
}

const STATUS_LABELS: Record<string, string> = {
  all: "Todos",
  active: "Ativos",
  inactive: "Inativos",
}

type CustomerFiltersBarProps = {
  filters: CustomerFilters
  onSearchChange: (value: string) => void
  onTypeChange: (value: "all" | "person" | "company") => void
  onStatusChange: (value: "all" | "active" | "inactive") => void
}

export function CustomerFiltersBar({
  filters,
  onSearchChange,
  onTypeChange,
  onStatusChange,
}: CustomerFiltersBarProps) {
  return (
    <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2 lg:grid-cols-3">
      <Field>
        <FieldLabel>Busca</FieldLabel>
        <Input
          value={filters.search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Nome, documento, código ou e-mail"
        />
      </Field>

      <Field>
        <FieldLabel>Tipo</FieldLabel>
        <Select
          items={TYPE_LABELS}
          value={filters.type}
          onValueChange={(value) =>
            onTypeChange((value ?? "all") as "all" | "person" | "company")
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="person">Pessoa física</SelectItem>
              <SelectItem value="company">Empresa</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      <Field>
        <FieldLabel>Status</FieldLabel>
        <Select
          items={STATUS_LABELS}
          value={filters.status}
          onValueChange={(value) =>
            onStatusChange((value ?? "all") as "all" | "active" | "inactive")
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
