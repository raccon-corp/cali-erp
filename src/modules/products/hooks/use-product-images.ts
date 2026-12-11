import * as React from "react"

import { Err, type Result } from "@/lib/result"
import { GetProductUseCase } from "@/modules/products/use-cases/get-product"
import { RemoveProductImageUseCase } from "@/modules/products/use-cases/remove-product-image"
import { ReorderProductImagesUseCase } from "@/modules/products/use-cases/reorder-product-images"
import { SetPrimaryProductImageUseCase } from "@/modules/products/use-cases/set-primary-product-image"
import { UploadProductImageUseCase } from "@/modules/products/use-cases/upload-product-image"
import type { ProductImage } from "@/modules/products/schemas/product-image"

export function useProductImages(productId: string | undefined) {
  const getProductUseCase = React.useMemo(() => new GetProductUseCase(), [])
  const uploadUseCase = React.useMemo(() => new UploadProductImageUseCase(), [])
  const removeUseCase = React.useMemo(() => new RemoveProductImageUseCase(), [])
  const setPrimaryUseCase = React.useMemo(
    () => new SetPrimaryProductImageUseCase(),
    [],
  )
  const reorderUseCase = React.useMemo(
    () => new ReorderProductImagesUseCase(),
    [],
  )

  const [images, setImages] = React.useState<ProductImage[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    if (!productId) {
      setLoading(false)
      return
    }

    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await getProductUseCase.execute(productId)

    if (requestId !== requestIdRef.current) {
      return
    }

    if (result.error) {
      setImages([])
      setError(result.message)
      setLoading(false)
      return
    }

    setImages(result.data.images)
    setLoading(false)
  }, [getProductUseCase, productId])

  React.useEffect(() => {
    void load()
  }, [load])

  const reload = React.useCallback(() => {
    void load()
  }, [load])

  const upload = React.useCallback(
    async (file: File): Promise<Result<ProductImage>> => {
      if (!productId) {
        return Err("Informe o produto.")
      }

      const result = await uploadUseCase.execute({ productId, file })

      if (!result.error) {
        setImages((prev) =>
          [...prev, result.data].sort((a, b) => a.sortOrder - b.sortOrder),
        )
      }

      return result
    },
    [productId, uploadUseCase],
  )

  const remove = React.useCallback(
    async (id: string): Promise<Result<void>> => {
      const result = await removeUseCase.execute(id)

      if (!result.error) {
        setImages((prev) => {
          const removed = prev.find((image) => image.id === id)
          const next = prev.filter((image) => image.id !== id)

          if (removed?.isPrimary && next.length > 0) {
            const sorted = [...next].sort((a, b) => a.sortOrder - b.sortOrder)
            const nextPrimaryId = sorted[0].id

            return next.map((image) => ({
              ...image,
              isPrimary: image.id === nextPrimaryId,
            }))
          }

          return next
        })
      }

      return result
    },
    [removeUseCase],
  )

  const setPrimary = React.useCallback(
    async (id: string): Promise<Result<void>> => {
      const result = await setPrimaryUseCase.execute(id)

      if (!result.error) {
        setImages((prev) =>
          prev.map((image) => ({ ...image, isPrimary: image.id === id })),
        )
      }

      return result
    },
    [setPrimaryUseCase],
  )

  const reorder = React.useCallback(
    async (orderedIds: string[]): Promise<Result<void>> => {
      const result = await reorderUseCase.execute({ orderedIds })

      if (!result.error) {
        setImages((prev) => {
          const byId = new Map(prev.map((image) => [image.id, image]))
          return orderedIds
            .map((id, index) => {
              const image = byId.get(id)
              return image ? { ...image, sortOrder: index } : null
            })
            .filter((image): image is ProductImage => image !== null)
        })
      }

      return result
    },
    [reorderUseCase],
  )

  return { images, loading, error, upload, remove, setPrimary, reorder, reload }
}
