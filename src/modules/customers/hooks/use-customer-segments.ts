import * as React from "react"

import { AddCustomerNoteUseCase } from "@/modules/customers/use-cases/add-customer-note"
import { ListCustomerSegmentsUseCase } from "@/modules/customers/use-cases/list-segments"
import { SetCustomerSegmentsUseCase } from "@/modules/customers/use-cases/set-customer-segments"
import type { CustomerSegment } from "@/modules/customers/schemas/customer"

export function useCustomerSegments(customerId: string) {
  const listUseCase = React.useMemo(() => new ListCustomerSegmentsUseCase(), [])
  const setUseCase = React.useMemo(() => new SetCustomerSegmentsUseCase(), [])
  const addNoteUseCase = React.useMemo(() => new AddCustomerNoteUseCase(), [])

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

  const setCustomerSegments = React.useCallback(
    async (segmentIds: string[]) => {
      const result = await setUseCase.execute(customerId, segmentIds)

      if (result.error) {
        return result
      }

      await load()
      return result
    },
    [setUseCase, customerId, load],
  )

  const addNote = React.useCallback(
    async (note: string) => {
      return addNoteUseCase.execute(customerId, note)
    },
    [addNoteUseCase, customerId],
  )

  return { segments, loading, error, reload, setCustomerSegments, addNote }
}
