import * as React from "react"

import { formatCurrency, formatQuantity } from "@/lib/format"
import { SetProductActiveUseCase } from "@/modules/products/use-cases/set-product-active"
import type { ProductListItem } from "@/schemas/products/product"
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
} from "@/view/components/ui/alert-dialog"
import { Badge } from "@/view/components/ui/badge"
import { Button } from "@/view/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/view/components/ui/table"
import { toast } from "@/view/components/ui/toast"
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
        className="size-12 shrink-0 rounded-none object-cover ring-1 ring-primary/15"
      />
    )
  }

  return (
    <div className="flex size-12 shrink-0 items-center justify-center bg-muted text-muted-foreground">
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

export function ProductTable({
  items,
  onView,
  onEdit,
  onChanged,
}: ProductTableProps) {
  return (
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
                  <span className="truncate font-medium">{product.name}</span>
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
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
