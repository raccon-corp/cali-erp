import type { Category } from "@/modules/products/schemas/category"
import type { ProductFilters } from "@/modules/products/schemas/product-filters"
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
import { Switch } from "@/components/ui/switch"

const ALL_CATEGORIES = "__all__"

type ProductFiltersBarProps = {
  filters: ProductFilters
  categories: Category[]
  onSearchChange: (value: string) => void
  onCategoryChange: (value: string | null) => void
  onStatusChange: (value: "all" | "active" | "inactive") => void
  onBelowMinimumChange: (value: boolean) => void
}

const STATUS_LABELS: Record<string, string> = {
  all: "Todos",
  active: "Ativos",
  inactive: "Inativos",
}

export function ProductFiltersBar({
  filters,
  categories,
  onSearchChange,
  onCategoryChange,
  onStatusChange,
  onBelowMinimumChange,
}: ProductFiltersBarProps) {
  const categoryItems: Record<string, string> = {
    [ALL_CATEGORIES]: "Todas",
  }

  for (const category of categories) {
    categoryItems[category.id] = category.name
  }

  return (
    <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2 lg:grid-cols-4">
      <Field className="sm:col-span-2 lg:col-span-1">
        <FieldLabel>Busca</FieldLabel>
        <Input
          value={filters.search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Nome, código ou SKU"
        />
      </Field>

      <Field>
        <FieldLabel>Categoria</FieldLabel>
        <Select
          items={categoryItems}
          value={filters.categoryId ?? ALL_CATEGORIES}
          onValueChange={(value) =>
            onCategoryChange(value && value !== ALL_CATEGORIES ? value : null)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value={ALL_CATEGORIES}>Todas</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      <Field>
        <FieldLabel>Status</FieldLabel>
        <Select
          items={STATUS_LABELS}
          value={filters.status}
          onValueChange={(value) => onStatusChange((value ?? "all") as "all" | "active" | "inactive")}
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

      <Field orientation="horizontal">
        <FieldLabel>Abaixo do mínimo</FieldLabel>
        <Switch
          checked={filters.belowMinimum}
          onCheckedChange={onBelowMinimumChange}
        />
      </Field>
    </div>
  )
}
