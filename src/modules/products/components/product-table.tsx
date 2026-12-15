import * as React from "react"

import { formatCurrency, formatQuantity } from "@/lib/format"
import { SetProductActiveUseCase } from "@/modules/products/use-cases/set-product-active"
import type { ProductListItem } from "@/modules/products/schemas/product"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { EyeIcon, ImageIcon, PencilIcon, PowerIcon, PowerOffIcon } from "lucide-react"

import { ProductStatusBadge } from "@/modules/products/components/product-status-badge"

type ProductTableProps = {
  items: ProductListItem[]
  onView: (id: string) => void
  onEdit: (id: string) => void
  onChanged: () => void
}

function formatPriceRange(minPrice: number | null, maxPrice: number | null): string {
  if (!minPrice && !maxPrice) {
    return "—"
  }

  if (minPrice != null && maxPrice != null && minPrice !== maxPrice) {
    return `${formatCurrency(minPrice)} – ${formatCurrency(maxPrice)}`
  }

  return formatCurrency(minPrice ?? maxPrice ?? 0)
}

function ProductThumbnail({ url, name }: { url: string | null; name: string }) {
  if (url) {
    return (
      <img
        src={url}
        alt={name}
        className="size-12 shrink-0 rounded-lg object-cover ring-1 ring-primary/15"
      />
    )
  }

  return (
    <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
      <ImageIcon className="size-5" />
    </div>
  )
}

function ToggleActiveAction({
  product,
  onChanged,
}: {
  product: ProductListItem
  onChanged: () => void
}) {
  const setProductActiveUseCase = React.useMemo(
    () => new SetProductActiveUseCase(),
    [],
  )
  const [pending, setPending] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  const handleToggle = async () => {
    setPending(true)

    const result = await setProductActiveUseCase.execute(
      product.id,
      !product.isActive,
    )

    setPending(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: product.isActive ? "Produto desativado." : "Produto ativado.",
      type: "success",
    })
    setOpen(false)
    onChanged()
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={product.isActive ? "Desativar" : "Ativar"}
          />
        }
      >
        {product.isActive ? <PowerOffIcon /> : <PowerIcon />}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {product.isActive ? "Desativar produto" : "Ativar produto"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {product.isActive
              ? `Deseja desativar o produto "${product.name}"?`
              : `Deseja ativar o produto "${product.name}"?`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant={product.isActive ? "destructive" : "default"}
            disabled={pending}
            onClick={() => void handleToggle()}
          >
            {pending ? "Aguarde…" : "Confirmar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function ProductActions({
  product,
  onView,
  onEdit,
  onChanged,
}: {
  product: ProductListItem
  onView: (id: string) => void
  onEdit: (id: string) => void
  onChanged: () => void
}) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Ver"
        onClick={() => onView(product.id)}
      >
        <EyeIcon />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Editar"
        onClick={() => onEdit(product.id)}
      >
        <PencilIcon />
      </Button>
      <ToggleActiveAction product={product} onChanged={onChanged} />
    </div>
  )
}

export function ProductTable({
  items,
  onView,
  onEdit,
  onChanged,
}: ProductTableProps) {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Variações</TableHead>
              <TableHead>Preço</TableHead>
              <TableHead>Estoque</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <ProductThumbnail
                      url={product.primaryImageUrl}
                      name={product.name}
                    />
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate font-medium">
                        {product.name}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {product.code}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{product.categoryName ?? "—"}</TableCell>
                <TableCell>{formatQuantity(product.variantsCount)}</TableCell>
                <TableCell className="font-medium text-primary">
                  {formatPriceRange(product.minPrice, product.maxPrice)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span>{formatQuantity(product.totalStock)}</span>
                    {product.belowMinimum && (
                      <Badge variant="warning">Abaixo do mínimo</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <ProductStatusBadge isActive={product.isActive} />
                </TableCell>
                <TableCell>
                  <ProductActions
                    product={product}
                    onView={onView}
                    onEdit={onEdit}
                    onChanged={onChanged}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-2 md:hidden">
        {items.map((product) => (
          <li
            key={product.id}
            className="flex flex-col gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
          >
            <div className="flex items-start gap-3">
              <ProductThumbnail
                url={product.primaryImageUrl}
                name={product.name}
              />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="min-w-0 truncate font-medium">
                    {product.name}
                  </span>
                  <ProductStatusBadge isActive={product.isActive} />
                </div>
                <span className="truncate text-xs text-muted-foreground">
                  {product.code}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {product.categoryName ?? "Sem categoria"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-border/60 pt-3 text-sm">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Variações</span>
                <span className="truncate font-medium">
                  {formatQuantity(product.variantsCount)}
                </span>
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Preço</span>
                <span className="truncate font-medium text-primary">
                  {formatPriceRange(product.minPrice, product.maxPrice)}
                </span>
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">Estoque</span>
                <span className="flex items-center gap-1.5 font-medium">
                  <span className="truncate">
                    {formatQuantity(product.totalStock)}
                  </span>
                  {product.belowMinimum && (
                    <Badge variant="warning">Mín.</Badge>
                  )}
                </span>
              </div>
            </div>

            <ProductActions
              product={product}
              onView={onView}
              onEdit={onEdit}
              onChanged={onChanged}
            />
          </li>
        ))}
      </ul>
    </>
  )
}
