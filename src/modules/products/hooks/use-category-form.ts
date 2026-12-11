import * as React from "react"

import type { Result } from "@/lib/result"
import { CreateCategoryUseCase } from "@/modules/products/use-cases/create-category"
import { DeleteCategoryUseCase } from "@/modules/products/use-cases/delete-category"
import {
  UpdateCategoryUseCase,
  type UpdateCategoryInput,
} from "@/modules/products/use-cases/update-category"
import type { Category, CategoryInput } from "@/modules/products/schemas/category"

export function useCategoryForm() {
  const createCategoryUseCase = React.useMemo(
    () => new CreateCategoryUseCase(),
    [],
  )
  const updateCategoryUseCase = React.useMemo(
    () => new UpdateCategoryUseCase(),
    [],
  )
  const deleteCategoryUseCase = React.useMemo(
    () => new DeleteCategoryUseCase(),
    [],
  )

  const [creating, setCreating] = React.useState(false)
  const [updating, setUpdating] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)

  const create = React.useCallback(
    async (input: CategoryInput): Promise<Result<Category>> => {
      setCreating(true)
      const result = await createCategoryUseCase.execute(input)
      setCreating(false)
      return result
    },
    [createCategoryUseCase],
  )

  const update = React.useCallback(
    async (input: UpdateCategoryInput): Promise<Result<Category>> => {
      setUpdating(true)
      const result = await updateCategoryUseCase.execute(input)
      setUpdating(false)
      return result
    },
    [updateCategoryUseCase],
  )

  const remove = React.useCallback(
    async (id: string): Promise<Result<void>> => {
      setDeleting(true)
      const result = await deleteCategoryUseCase.execute(id)
      setDeleting(false)
      return result
    },
    [deleteCategoryUseCase],
  )

  return { create, update, remove, creating, updating, deleting }
}
