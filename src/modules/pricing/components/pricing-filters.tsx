import type { Category } from "@/modules/products/schemas/category"
import type {
  PricingFilters,
  PricingStatus,
} from "@/modules/pricing/schemas/pricing-filters"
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

const ALL_CATEGORIES = "__all__"

const STATUS_LABELS: Record<PricingStatus, string> = {
  all: "Todos",
  sem_preco: "Sem preço",
  abaixo_minimo: "Abaixo do mínimo",
  inativo: "Inativos",
}

type PricingFiltersBarProps = {
  filters: PricingFilters
  categories: Category[]
  onSearchChange: (value: string) => void
  onCategoryChange: (value: string | null) => void
  onStatusChange: (value: PricingStatus) => void
}

export function PricingFiltersBar({
  filters,
  categories,
  onSearchChange,
  onCategoryChange,
  onStatusChange,
}: PricingFiltersBarProps) {
  const categoryItems: Record<string, string> = {
    [ALL_CATEGORIES]: "Todas",
  }

  for (const category of categories) {
    categoryItems[category.id] = category.name
  }

  return (
    <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2 lg:grid-cols-3">
      <Field>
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
          onValueChange={(value) => onStatusChange((value ?? "all") as PricingStatus)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="sem_preco">Sem preço</SelectItem>
              <SelectItem value="abaixo_minimo">Abaixo do mínimo</SelectItem>
              <SelectItem value="inativo">Inativos</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
    </div>
  )
}
