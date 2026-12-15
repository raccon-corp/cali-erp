import * as React from "react"

import { useNavigate } from "react-router-dom"

import { CategoryDialog } from "@/modules/products/components/categories/category-dialog"
import { ProductStatusBadge } from "@/modules/products/components/product-status-badge"
import { buildHierarchicalCategories } from "@/modules/products/lib/category-tree"
import { useCategories } from "@/modules/products/hooks/use-categories"
import { useCategoryForm } from "@/modules/products/hooks/use-category-form"
import type { Category } from "@/modules/products/schemas/category"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { ArrowLeftIcon, FolderIcon, PencilIcon, Trash2Icon } from "lucide-react"

export function CategoriesPage() {
  const navigate = useNavigate()
  const { categories, loading, error, reload } = useCategories()
  const { remove, deleting } = useCategoryForm()

  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Category | null>(null)
  const [categoryToDelete, setCategoryToDelete] =
    React.useState<Category | null>(null)
  const [deleteError, setDeleteError] = React.useState<string | null>(null)

  const hierarchical = React.useMemo(
    () => buildHierarchicalCategories(categories),
    [categories],
  )

  const parentNameById = React.useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  )

  const openCreate = () => {
    setEditing(null)
    setDialogOpen(true)
  }

  const openEdit = (category: Category) => {
    setEditing(category)
    setDialogOpen(true)
  }

  const handleDelete = async () => {
    if (!categoryToDelete) {
      return
    }

    setDeleteError(null)

    const result = await remove(categoryToDelete.id)

    if (result.error) {
      setDeleteError(result.message)
      setCategoryToDelete(null)
      return
    }

    toast.add({
      title: "Sucesso",
      description: "Categoria excluída.",
      type: "success",
    })
    setCategoryToDelete(null)
    reload()
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Voltar"
          onClick={() => navigate("/produtos")}
        >
          <ArrowLeftIcon />
        </Button>
        <h1 className="min-w-0 flex-1 border-l-4 border-primary pl-3 font-heading text-2xl font-semibold tracking-wider uppercase">
          Categorias
        </h1>
        <Button className="w-full sm:w-auto" onClick={openCreate}>
          Nova categoria
        </Button>
      </header>

      {deleteError && (
        <Alert variant="destructive">
          <AlertTitle>Não foi possível excluir</AlertTitle>
          <AlertDescription>{deleteError}</AlertDescription>
          <AlertAction>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDeleteError(null)}
            >
              Fechar
            </Button>
          </AlertAction>
        </Alert>
      )}

      {loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar categorias</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={reload}>
              Tentar novamente
            </Button>
          </AlertAction>
        </Alert>
      ) : hierarchical.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhuma categoria</EmptyTitle>
            <EmptyDescription>
              Cadastre categorias para organizar seus produtos.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Categoria pai</TableHead>
                <TableHead>Produtos</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hierarchical.map(({ category, depth }) => (
                <TableRow key={category.id}>
                  <TableCell>
                    <span
                      className="font-medium"
                      style={{ paddingLeft: `${depth * 1.5}rem` }}
                    >
                      {category.name}
                    </span>
                  </TableCell>
                  <TableCell>
                    {category.parentId
                      ? (parentNameById.get(category.parentId) ?? "—")
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{category.productCount}</Badge>
                  </TableCell>
                  <TableCell>
                    <ProductStatusBadge isActive={category.isActive} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Editar"
                        onClick={() => openEdit(category)}
                      >
                        <PencilIcon />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Excluir"
                        onClick={() => setCategoryToDelete(category)}
                      >
                        <Trash2Icon />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <ul className="flex flex-col gap-2 md:hidden">
          {hierarchical.map(({ category, depth }) => (
            <li
              key={category.id}
              className="flex flex-col gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col gap-1">
                  <span
                    className="truncate font-medium"
                    style={{ paddingLeft: `${Math.min(depth, 4) * 0.75}rem` }}
                  >
                    {category.name}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {category.parentId
                      ? (parentNameById.get(category.parentId) ??
                        "Sem categoria pai")
                      : "Categoria raiz"}
                  </span>
                </div>
                <ProductStatusBadge isActive={category.isActive} />
              </div>

              <div className="flex items-center justify-between border-t border-border/60 pt-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Produtos</span>
                  <Badge variant="secondary">{category.productCount}</Badge>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Editar"
                    onClick={() => openEdit(category)}
                  >
                    <PencilIcon />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Excluir"
                    onClick={() => setCategoryToDelete(category)}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        </>
      )}

      <AlertDialog
        open={categoryToDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCategoryToDelete(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir categoria</AlertDialogTitle>
            <AlertDialogDescription>
              Deseja excluir a categoria "{categoryToDelete?.name}"?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleting}
              onClick={() => void handleDelete()}
            >
              {deleting ? "Aguarde…" : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <CategoryDialog
        categories={categories}
        editing={editing}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSaved={reload}
      />
    </div>
  )
}
