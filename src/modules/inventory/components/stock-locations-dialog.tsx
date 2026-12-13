import * as React from "react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { useStockLocations } from "@/modules/inventory/hooks/use-stock-locations"
import { locationKindLabels } from "@/modules/inventory/lib/stock-labels"
import type { StockLocation, StockLocationKind } from "@/modules/inventory/schemas/stock-location"
import { PencilIcon, PlusIcon, PowerIcon, PowerOffIcon, WarehouseIcon } from "lucide-react"

type EditingState = {
  id: string | null
  name: string
  kind: StockLocationKind
  address: string
  isActive: boolean
}

const EMPTY_EDITING: EditingState = {
  id: null,
  name: "",
  kind: "store",
  address: "",
  isActive: true,
}

type StockLocationsDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function StockLocationsDialog({
  open,
  onOpenChange,
}: StockLocationsDialogProps) {
  const { locations, loading, error, reload, create, update, toggleActive } =
    useStockLocations()

  const [editing, setEditing] = React.useState<EditingState | null>(null)
  const [fieldError, setFieldError] = React.useState<string | null>(null)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [togglingId, setTogglingId] = React.useState<string | null>(null)

  const handleNew = () => {
    setEditing(EMPTY_EDITING)
    setFieldError(null)
    setFormError(null)
  }

  const handleEdit = (location: StockLocation) => {
    setEditing({
      id: location.id,
      name: location.name,
      kind: location.kind,
      address: location.address ?? "",
      isActive: location.isActive,
    })
    setFieldError(null)
    setFormError(null)
  }

  const handleSave = async () => {
    if (!editing) {
      return
    }

    setFieldError(null)
    setFormError(null)

    if (!editing.name.trim()) {
      setFieldError("Informe o nome do local.")
      return
    }

    setSaving(true)
    const result = editing.id
      ? await update({
          id: editing.id,
          name: editing.name.trim(),
          kind: editing.kind,
          address: editing.address.trim() || null,
          isActive: editing.isActive,
        })
      : await create({
          name: editing.name.trim(),
          kind: editing.kind,
          address: editing.address.trim() || null,
          isActive: editing.isActive,
        })
    setSaving(false)

    if (result.error) {
      setFormError(result.message)
      return
    }

    setEditing(null)
  }

  const handleToggle = async (location: StockLocation) => {
    setTogglingId(location.id)
    const result = await toggleActive(location.id, !location.isActive)
    setTogglingId(null)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: location.isActive ? "Local desativado." : "Local ativado.",
      type: "success",
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Locais de estoque</DialogTitle>
          <DialogDescription>
            Gerencie os locais onde o estoque é controlado.
          </DialogDescription>
        </DialogHeader>

        {editing ? (
          <FieldGroup>
            <Field>
              <FieldLabel>Nome</FieldLabel>
              <Input
                value={editing.name}
                onChange={(event) =>
                  setEditing((prev) =>
                    prev ? { ...prev, name: event.target.value } : prev,
                  )
                }
                placeholder="Ex.: Depósito Central"
              />
            </Field>

            <Field>
              <FieldLabel>Tipo</FieldLabel>
              <Select
                items={locationKindLabels}
                value={editing.kind}
                onValueChange={(value) =>
                  setEditing((prev) =>
                    prev
                      ? { ...prev, kind: (value ?? "store") as StockLocationKind }
                      : prev,
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {Object.entries(locationKindLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel>Endereço</FieldLabel>
              <Textarea
                value={editing.address}
                onChange={(event) =>
                  setEditing((prev) =>
                    prev ? { ...prev, address: event.target.value } : prev,
                  )
                }
                placeholder="Endereço do local (opcional)"
              />
            </Field>

            {fieldError && <FieldError>{fieldError}</FieldError>}

            {formError && (
              <Alert variant="destructive">
                <AlertTitle>Erro ao salvar local</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setEditing(null)}>
                Cancelar
              </Button>
              <Button disabled={saving} onClick={() => void handleSave()}>
                {saving ? "Aguarde…" : "Salvar"}
              </Button>
            </DialogFooter>
          </FieldGroup>
        ) : (
          <>
            <div className="flex justify-end">
              <Button onClick={handleNew}>
                <PlusIcon data-icon="inline-start" />
                Novo local
              </Button>
            </div>

            {loading ? (
              <div className="flex flex-col gap-2">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : error ? (
              <Alert variant="destructive">
                <AlertTitle>Erro ao carregar locais</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : locations.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                <WarehouseIcon className="size-5" />
                Nenhum local cadastrado.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {locations.map((location) => (
                    <TableRow key={location.id}>
                      <TableCell className="font-medium">
                        {location.name}
                      </TableCell>
                      <TableCell>
                        {locationKindLabels[location.kind] ?? location.kind}
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-muted-foreground">
                          {location.isActive ? "Ativo" : "Inativo"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Editar"
                            onClick={() => handleEdit(location)}
                          >
                            <PencilIcon />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={location.isActive ? "Desativar" : "Ativar"}
                            disabled={togglingId === location.id}
                            onClick={() => void handleToggle(location)}
                          >
                            {location.isActive ? <PowerOffIcon /> : <PowerIcon />}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => void reload()}
              className="self-start"
            >
              Atualizar
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
