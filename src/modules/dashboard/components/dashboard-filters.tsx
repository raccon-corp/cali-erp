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
import type { LocationOption } from "@/modules/dashboard/repositories/dashboard-repository"
import type { DashboardFilters } from "@/modules/dashboard/schemas/dashboard-filters"

const PRESET_LABELS: Record<string, string> = {
  today: "Hoje",
  "7d": "Últimos 7 dias",
  "30d": "Últimos 30 dias",
  month: "Mês atual",
  custom: "Personalizado",
}

const ALL_LOCATIONS = "__all__"

type DashboardFiltersBarProps = {
  filters: DashboardFilters
  locations: LocationOption[]
  onPresetChange: (preset: DashboardFilters["preset"]) => void
  onStartDateChange: (value: string | null) => void
  onEndDateChange: (value: string | null) => void
  onLocationChange: (value: string | null) => void
}

export function DashboardFiltersBar({
  filters,
  locations,
  onPresetChange,
  onStartDateChange,
  onEndDateChange,
  onLocationChange,
}: DashboardFiltersBarProps) {
  const locationItems: Record<string, string> = {
    [ALL_LOCATIONS]: "Todos os locais",
  }

  for (const location of locations) {
    locationItems[location.id] = location.name
  }

  return (
    <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2 lg:grid-cols-4">
      <Field>
        <FieldLabel>Período</FieldLabel>
        <Select
          items={PRESET_LABELS}
          value={filters.preset}
          onValueChange={(value) =>
            onPresetChange((value as DashboardFilters["preset"]) ?? "30d")
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="today">Hoje</SelectItem>
              <SelectItem value="7d">Últimos 7 dias</SelectItem>
              <SelectItem value="30d">Últimos 30 dias</SelectItem>
              <SelectItem value="month">Mês atual</SelectItem>
              <SelectItem value="custom">Personalizado</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      {filters.preset === "custom" && (
        <>
          <Field>
            <FieldLabel>De</FieldLabel>
            <Input
              type="date"
              value={filters.startDate ?? ""}
              onChange={(event) => onStartDateChange(event.target.value || null)}
            />
          </Field>
          <Field>
            <FieldLabel>Até</FieldLabel>
            <Input
              type="date"
              value={filters.endDate ?? ""}
              onChange={(event) => onEndDateChange(event.target.value || null)}
            />
          </Field>
        </>
      )}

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
              <SelectItem value={ALL_LOCATIONS}>Todos os locais</SelectItem>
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
