import type { GeneralDraft } from "@/modules/products/hooks/use-product-form"
import type { Category } from "@/schemas/products/category"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/view/components/ui/field"
import { Input } from "@/view/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/view/components/ui/select"
import { Switch } from "@/view/components/ui/switch"
import { Textarea } from "@/view/components/ui/textarea"

const NO_CATEGORY = "__none__"

const UNITS = ["UN", "PC", "CX", "KG", "G", "L", "ML", "M", "M2"]

type GeneralFieldsProps = {
  general: GeneralDraft
  categories: Category[]
  errors: Record<string, string>
  onFieldChange: <K extends keyof GeneralDraft>(
    field: K,
    value: GeneralDraft[K],
  ) => void
}

export function GeneralFields({
  general,
  categories,
  errors,
  onFieldChange,
}: GeneralFieldsProps) {
  const categoryItems: Record<string, string> = {
    [NO_CATEGORY]: "Sem categoria",
  }

  for (const category of categories) {
    categoryItems[category.id] = category.name
  }

  const unitItems: Record<string, string> = Object.fromEntries(
    UNITS.map((unit) => [unit, unit]),
  )

  return (
    <FieldGroup>
      <Field data-invalid={Boolean(errors.code)}>
        <FieldLabel>Código</FieldLabel>
        <Input
          value={general.code}
          onChange={(event) => onFieldChange("code", event.target.value)}
          placeholder="Ex.: PRD-001"
          aria-invalid={Boolean(errors.code)}
        />
        <FieldError>{errors.code}</FieldError>
      </Field>

      <Field data-invalid={Boolean(errors.name)}>
        <FieldLabel>Nome</FieldLabel>
        <Input
          value={general.name}
          onChange={(event) => onFieldChange("name", event.target.value)}
          placeholder="Nome do produto"
          aria-invalid={Boolean(errors.name)}
        />
        <FieldError>{errors.name}</FieldError>
      </Field>

      <Field>
        <FieldLabel>Categoria</FieldLabel>
        <Select
          items={categoryItems}
          value={general.categoryId ?? NO_CATEGORY}
          onValueChange={(value) =>
            onFieldChange(
              "categoryId",
              value && value !== NO_CATEGORY ? value : null,
            )
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value={NO_CATEGORY}>Sem categoria</SelectItem>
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
        <FieldLabel>Marca</FieldLabel>
        <Input
          value={general.brand}
          onChange={(event) => onFieldChange("brand", event.target.value)}
          placeholder="Marca"
        />
      </Field>

      <Field>
        <FieldLabel>Unidade</FieldLabel>
        <Select
          items={unitItems}
          value={general.unit}
          onValueChange={(value) => onFieldChange("unit", value ?? "UN")}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {UNITS.map((unit) => (
                <SelectItem key={unit} value={unit}>
                  {unit}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      <Field>
        <FieldLabel>Descrição</FieldLabel>
        <Textarea
          value={general.description}
          onChange={(event) => onFieldChange("description", event.target.value)}
          placeholder="Descrição do produto"
        />
      </Field>

      <Field orientation="horizontal">
        <FieldLabel>Ativo</FieldLabel>
        <Switch
          checked={general.isActive}
          onCheckedChange={(checked) => onFieldChange("isActive", checked)}
        />
      </Field>
    </FieldGroup>
  )
}
