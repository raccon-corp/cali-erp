import * as React from "react"

import { buildHierarchicalCategories, collectDescendantIds } from "@/modules/products/lib/category-tree"
import { useCategoryForm } from "@/modules/products/hooks/use-category-form"
import {
  categoryInputSchema,
  type Category,
} from "@/schemas/products/category"
import { Alert, AlertDescription, AlertTitle } from "@/view/components/ui/alert"
import { Button } from "@/view/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/view/components/ui/dialog"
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

const NO_PARENT = "__none__"

type CategoryDialogProps = {
  categories: Category[]
  editing: Category | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}

export function CategoryDialog({
  categories,
  editing,
  open,
  onOpenChange,
  onSaved,
}: CategoryDialogProps) {
  const { create, update, creating, updating } = useCategoryForm()

  const [name, setName] = React.useState("")
  const [parentId, setParentId] = React.useState<string | null>(null)
  const [description, setDescription] = React.useState("")
  const [isActive, setIsActive] = React.useState(true)
  const [fieldError, setFieldError] = React.useState<string | null>(null)
  const [formError, setFormError] = React.useState<string | null>(null)

  const submitting = creating || updating

  React.useEffect(() => {
    if (!open) {
      return
    }

    setName(editing?.name ?? "")
    setParentId(editing?.parentId ?? null)
    setDescription(editing?.description ?? "")
    setIsActive(editing?.isActive ?? true)
    setFieldError(null)
    setFormError(null)
  }, [open, editing])

  const excludedIds = React.useMemo(() => {
    if (!editing) {
      return new Set<string>()
    }

    const descendants = collectDescendantIds(categories, editing.id)
    descendants.add(editing.id)
    return descendants
  }, [categories, editing])

  const hierarchical = React.useMemo(
    () => buildHierarchicalCategories(categories),
    [categories],
  )

  const parentOptions = hierarchical.filter(
    (item) => !excludedIds.has(item.category.id),
  )

  const parentItems: Record<string, string> = {
    [NO_PARENT]: "Nenhuma",
  }

  for (const { category, depth } of parentOptions) {
    parentItems[category.id] = `${"\u00A0".repeat(depth * 2)}${category.name}`
  }

  const handleSubmit = async () => {
    setFieldError(null)
    setFormError(null)

    const input = {
      parentId,
      name: name.trim(),
      description: description.trim() || null,
      isActive,
    }

    const parsed = categoryInputSchema.safeParse(input)

    if (!parsed.success) {
      const nameIssue = parsed.error.issues.find((issue) =>
        issue.path.includes("name"),
      )
      setFieldError(nameIssue?.message ?? "Dados da categoria inválidos.")
      return
    }

    const result = editing
      ? await update({ ...parsed.data, id: editing.id })
      : await create(parsed.data)

    if (result.error) {
      setFormError(result.message)
      return
    }

    onSaved()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {editing ? "Editar categoria" : "Nova categoria"}
          </DialogTitle>
          <DialogDescription>
            {editing
              ? "Atualize os dados da categoria."
              : "Cadastre uma nova categoria."}
          </DialogDescription>
        </DialogHeader>

        <FieldGroup>
          <Field data-invalid={Boolean(fieldError)}>
            <FieldLabel>Nome</FieldLabel>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Nome da categoria"
              aria-invalid={Boolean(fieldError)}
            />
            <FieldError>{fieldError}</FieldError>
          </Field>

          <Field>
            <FieldLabel>Categoria pai</FieldLabel>
            <Select
              items={parentItems}
              value={parentId ?? NO_PARENT}
              onValueChange={(value) =>
                setParentId(value && value !== NO_PARENT ? value : null)
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value={NO_PARENT}>Nenhuma</SelectItem>
                  {parentOptions.map(({ category, depth }) => (
                    <SelectItem key={category.id} value={category.id}>
                      {"\u00A0".repeat(depth * 2)}
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel>Descrição</FieldLabel>
            <Textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Descrição da categoria"
            />
          </Field>

          <Field orientation="horizontal">
            <FieldLabel>Ativo</FieldLabel>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </Field>
        </FieldGroup>

        {formError && (
          <Alert variant="destructive">
            <AlertTitle>Erro</AlertTitle>
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button disabled={submitting} onClick={() => void handleSubmit()}>
            {submitting ? "Aguarde…" : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
