import * as React from "react"

import { useProductImages } from "@/modules/products/hooks/use-product-images"
import type { ProductImage } from "@/modules/products/schemas/product-image"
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
import { toast } from "@/components/ui/toast"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ImageIcon,
  StarIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react"

type ProductImagesTabProps = {
  productId: string
}

export function ProductImagesTab({ productId }: ProductImagesTabProps) {
  const { images, loading, upload, remove, setPrimary, reorder } =
    useProductImages(productId)

  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const [imageToRemove, setImageToRemove] =
    React.useState<ProductImage | null>(null)
  const [removing, setRemoving] = React.useState(false)

  const sortedImages = [...images].sort((a, b) => a.sortOrder - b.sortOrder)

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    const result = await upload(file)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
    } else {
      toast.add({ title: "Sucesso", description: "Imagem enviada.", type: "success" })
    }

    event.target.value = ""
  }

  const handleRemove = async () => {
    if (!imageToRemove) {
      return
    }

    setRemoving(true)
    const result = await remove(imageToRemove.id)
    setRemoving(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({ title: "Sucesso", description: "Imagem removida.", type: "success" })
    setImageToRemove(null)
  }

  const handleSetPrimary = async (id: string) => {
    const result = await setPrimary(id)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
    } else {
      toast.add({ title: "Sucesso", description: "Imagem principal definida.", type: "success" })
    }
  }

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction

    if (target < 0 || target >= sortedImages.length) {
      return
    }

    const ordered = [...sortedImages]
    const [item] = ordered.splice(index, 1)
    ordered.splice(target, 0, item)

    const result = await reorder(ordered.map((image) => image.id))

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="aspect-square w-full" />
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(event) => void handleFileChange(event)}
        />
        <Button
          variant="secondary"
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadIcon data-icon="inline-start" />
          Enviar imagem
        </Button>
      </div>

      {sortedImages.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ImageIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhuma imagem</EmptyTitle>
            <EmptyDescription>
              Envie uma imagem JPG, PNG ou WebP de até 5MB.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {sortedImages.map((image, index) => (
            <div
              key={image.id}
              className="flex flex-col gap-2 overflow-hidden rounded-xl border border-primary/20 bg-secondary/20 p-2"
            >
              <img
                src={image.url ?? undefined}
                alt="Imagem do produto"
                className="aspect-square w-full rounded-lg object-cover"
              />
              <div className="flex items-center justify-between gap-2">
                {image.isPrimary && <Badge variant="primary">Principal</Badge>}
                {!image.isPrimary && <span />}
              </div>
              <div className="flex flex-wrap gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Definir como principal"
                  disabled={image.isPrimary}
                  onClick={() => void handleSetPrimary(image.id)}
                >
                  <StarIcon />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Mover para cima"
                  disabled={index === 0}
                  onClick={() => void handleMove(index, -1)}
                >
                  <ArrowUpIcon />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Mover para baixo"
                  disabled={index === sortedImages.length - 1}
                  onClick={() => void handleMove(index, 1)}
                >
                  <ArrowDownIcon />
                </Button>

                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Remover imagem"
                  onClick={() => setImageToRemove(image)}
                >
                  <Trash2Icon />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AlertDialog
        open={imageToRemove !== null}
        onOpenChange={(open) => {
          if (!open) {
            setImageToRemove(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover imagem</AlertDialogTitle>
            <AlertDialogDescription>
              Deseja remover esta imagem do produto?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={removing}
              onClick={() => void handleRemove()}
            >
              {removing ? "Aguarde…" : "Remover"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
