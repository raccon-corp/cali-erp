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
import type { Category } from "@/modules/products/schemas/category"
import type {
  StockPositionFilters,
  StockPositionStatus,
} from "@/modules/inventory/schemas/stock-filters"
import type { StockLocation } from "@/modules/inventory/schemas/stock-location"

const ALL_LOCATIONS = "__all__"
const ALL_CATEGORIES = "__all__"

const STATUS_ITEMS: Record<string, string> = {
  all: "Todos",
  below_min: "Abaixo do mínimo",
  zero: "Zerados",
}

type StockFiltersBarProps = {
  filters: StockPositionFilters
  locations: StockLocation[]
  categories: Category[]
  onSearchChange: (value: string) => void
  onLocationChange: (value: string | null) => void
  onCategoryChange: (value: string | null) => void
  onStatusChange: (value: StockPositionStatus) => void
  onActiveOnlyChange: (value: boolean) => void
}

export function StockFiltersBar({
  filters,
  locations,
  categories,
  onSearchChange,
  onLocationChange,
  onCategoryChange,
  onStatusChange,
  onActiveOnlyChange,
}: StockFiltersBarProps) {
  const locationItems: Record<string, string> = {
    [ALL_LOCATIONS]: "Todos",
  }

  for (const location of locations) {
    locationItems[location.id] = location.name
  }

  const categoryItems: Record<string, string> = {
    [ALL_CATEGORIES]: "Todas",
  }

  for (const category of categories) {
    categoryItems[category.id] = category.name
  }

  return (
    <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2 lg:grid-cols-5">
      <Field className="sm:col-span-2 lg:col-span-1">
        <FieldLabel>Busca</FieldLabel>
        <Input
          value={filters.search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Nome, código, SKU ou código de barras"
        />
      </Field>

      <Field>
        <FieldLabel>Local</FieldLabel>
        <Select
          items={locationItems}
          value={filters.locationId ?? ALL_LOCATIONS}
          onValueChange={(value) =>
            onLocationChange(value && value !== ALL_LOCATIONS ? value : null)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value={ALL_LOCATIONS}>Todos</SelectItem>
              {locations.map((location) => (
                <SelectItem key={location.id} value={location.id}>
                  {location.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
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
          items={STATUS_ITEMS}
          value={filters.status}
          onValueChange={(value) =>
            onStatusChange((value ?? "all") as StockPositionStatus)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="below_min">Abaixo do mínimo</SelectItem>
              <SelectItem value="zero">Zerados</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      <Field orientation="horizontal">
        <FieldLabel>Apenas ativos</FieldLabel>
        <Switch
          checked={filters.activeOnly}
          onCheckedChange={onActiveOnlyChange}
        />
      </Field>
    </div>
  )
}
