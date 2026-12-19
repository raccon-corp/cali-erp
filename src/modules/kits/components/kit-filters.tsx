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

const STATUS_LABELS: Record<string, string> = {
  all: "Todos",
  active: "Ativos",
  inactive: "Inativos",
}

type KitFiltersBarProps = {
  search: string
  status: "all" | "active" | "inactive"
  onSearchChange: (value: string) => void
  onStatusChange: (value: "all" | "active" | "inactive") => void
}

export function KitFiltersBar({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: KitFiltersBarProps) {
  return (
    <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2">
      <Field>
        <FieldLabel>Busca</FieldLabel>
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Nome ou código do kit"
        />
      </Field>

      <Field>
        <FieldLabel>Status</FieldLabel>
        <Select
          items={STATUS_LABELS}
          value={status}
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
