import * as React from "react"

import { CreateCustomerSegmentUseCase } from "@/modules/customers/use-cases/create-segment"
import { ListCustomerSegmentsUseCase } from "@/modules/customers/use-cases/list-segments"
import { SetCustomerSegmentActiveUseCase } from "@/modules/customers/use-cases/set-segment-active"
import { UpdateCustomerSegmentUseCase } from "@/modules/customers/use-cases/update-segment"
import type {
  CustomerSegment,
  CustomerSegmentInput,
  UpdateCustomerSegmentInput,
} from "@/modules/customers/schemas/customer"

export function useSegments() {
  const listUseCase = React.useMemo(() => new ListCustomerSegmentsUseCase(), [])
  const createUseCase = React.useMemo(() => new CreateCustomerSegmentUseCase(), [])
  const updateUseCase = React.useMemo(() => new UpdateCustomerSegmentUseCase(), [])
  const toggleUseCase = React.useMemo(
    () => new SetCustomerSegmentActiveUseCase(),
    [],
  )

  const [segments, setSegments] = React.useState<CustomerSegment[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const load = React.useCallback(async () => {
    setLoading(true)
    setError(null)

    const result = await listUseCase.execute()

    if (result.error) {
      setSegments([])
      setError(result.message)
      setLoading(false)
      return
    }

    setSegments(result.data)
    setLoading(false)
  }, [listUseCase])

  React.useEffect(() => {
    void load()
  }, [load, reloadKey])

  const reload = React.useCallback(() => setReloadKey((key) => key + 1), [])

  const create = React.useCallback(
    async (input: CustomerSegmentInput) => {
      const result = await createUseCase.execute(input)
      if (!result.error) {
        await load()
      }
      return result
    },
    [createUseCase, load],
  )

  const update = React.useCallback(
    async (input: UpdateCustomerSegmentInput) => {
      const result = await updateUseCase.execute(input)
      if (!result.error) {
        await load()
      }
      return result
    },
    [updateUseCase, load],
  )

  const toggleActive = React.useCallback(
    async (id: string, isActive: boolean) => {
      const result = await toggleUseCase.execute(id, isActive)
      if (!result.error) {
        await load()
      }
      return result
    },
    [toggleUseCase, load],
  )

  return { segments, loading, error, reload, create, update, toggleActive }
}
