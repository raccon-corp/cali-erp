import * as React from "react"

import { useSegments } from "@/modules/customers/hooks/use-segments"
import type { CustomerSegment } from "@/modules/customers/schemas/customer"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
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
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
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
import { PencilIcon, PlusIcon, TagsIcon } from "lucide-react"

type SegmentFormState = {
  name: string
  description: string
}

const EMPTY_FORM: SegmentFormState = { name: "", description: "" }

export function CustomerSegmentsManager() {
  const { segments, loading, error, reload, create, update, toggleActive } =
    useSegments()

  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<CustomerSegment | null>(null)
  const [form, setForm] = React.useState<SegmentFormState>(EMPTY_FORM)
  const [submitting, setSubmitting] = React.useState(false)

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setDialogOpen(true)
  }

  const openEdit = (segment: CustomerSegment) => {
    setEditing(segment)
    setForm({ name: segment.name, description: segment.description ?? "" })
    setDialogOpen(true)
  }

  const handleSubmit = async () => {
    setSubmitting(true)

    const result = editing
      ? await update({ id: editing.id, name: form.name, description: form.description || null })
      : await create({ name: form.name, description: form.description || null })

    setSubmitting(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({ title: "Sucesso", description: "Segmento salvo.", type: "success" })
    setDialogOpen(false)
  }

  const handleToggle = async (segment: CustomerSegment) => {
    const result = await toggleActive(segment.id, !segment.isActive)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Agrupe clientes para ações de marketing e descontos.
        </p>
        <Button onClick={openCreate}>
          <PlusIcon data-icon="inline-start" />
          Novo segmento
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
          <AlertTitle>Erro ao carregar segmentos</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={reload}>
              Tentar novamente
            </Button>
          </AlertAction>
        </Alert>
      ) : segments.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TagsIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhum segmento</EmptyTitle>
            <EmptyDescription>
              Crie segmentos para organizar seus clientes.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Segmento</TableHead>
              <TableHead>Clientes</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {segments.map((segment) => (
              <TableRow key={segment.id}>
                <TableCell>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{segment.name}</span>
                    {segment.description && (
                      <span className="truncate text-xs text-muted-foreground">
                        {segment.description}
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>{segment.memberCount}</TableCell>
                <TableCell>
                  {segment.isActive ? (
                    <Badge variant="success">Ativo</Badge>
                  ) : (
                    <Badge variant="secondary">Inativo</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-2">
                    <Switch
                      checked={segment.isActive}
                      onCheckedChange={() => void handleToggle(segment)}
                      aria-label={segment.isActive ? "Desativar" : "Ativar"}
                    />
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Editar"
                      onClick={() => openEdit(segment)}
                    >
                      <PencilIcon />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Editar segmento" : "Novo segmento"}</DialogTitle>
            <DialogDescription>
              Informe o nome e uma descrição opcional.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Field>
              <FieldLabel>Nome</FieldLabel>
              <Input
                value={form.name}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, name: event.target.value }))
                }
                placeholder="Ex.: Clientes VIP"
              />
            </Field>
            <Field>
              <FieldLabel>Descrição</FieldLabel>
              <Textarea
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, description: event.target.value }))
                }
                placeholder="Descrição opcional"
              />
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              disabled={submitting || !form.name.trim()}
              onClick={() => void handleSubmit()}
            >
              {submitting ? "Salvando…" : "Salvar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
