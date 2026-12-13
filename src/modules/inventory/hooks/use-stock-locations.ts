import * as React from "react"

import type { Result } from "@/lib/result"
import type {
  StockLocation,
  StockLocationInput,
  UpdateStockLocationInput,
} from "@/modules/inventory/schemas/stock-location"
import { CreateStockLocationUseCase } from "@/modules/inventory/use-cases/create-stock-location"
import { ListStockLocationsUseCase } from "@/modules/inventory/use-cases/list-stock-locations"
import { SetStockLocationActiveUseCase } from "@/modules/inventory/use-cases/set-stock-location-active"
import { UpdateStockLocationUseCase } from "@/modules/inventory/use-cases/update-stock-location"

export function useStockLocations() {
  const listUseCase = React.useMemo(() => new ListStockLocationsUseCase(), [])
  const createUseCase = React.useMemo(() => new CreateStockLocationUseCase(), [])
  const updateUseCase = React.useMemo(() => new UpdateStockLocationUseCase(), [])
  const toggleUseCase = React.useMemo(
    () => new SetStockLocationActiveUseCase(),
    [],
  )

  const [locations, setLocations] = React.useState<StockLocation[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const load = React.useCallback(async () => {
    setLoading(true)
    setError(null)

    const result = await listUseCase.execute()

    if (result.error) {
      setLocations([])
      setError(result.message)
      setLoading(false)
      return
    }

    setLocations(result.data)
    setLoading(false)
  }, [listUseCase])

  React.useEffect(() => {
    void load()
  }, [load])

  const create = React.useCallback(
    async (input: StockLocationInput): Promise<Result<StockLocation>> => {
      const result = await createUseCase.execute(input)

      if (!result.error) {
        await load()
      }

      return result
    },
    [createUseCase, load],
  )

  const update = React.useCallback(
    async (input: UpdateStockLocationInput): Promise<Result<StockLocation>> => {
      const result = await updateUseCase.execute(input)

      if (!result.error) {
        await load()
      }

      return result
    },
    [updateUseCase, load],
  )

  const toggleActive = React.useCallback(
    async (id: string, isActive: boolean): Promise<Result<StockLocation>> => {
      const result = await toggleUseCase.execute(id, isActive)

      if (!result.error) {
        await load()
      }

      return result
    },
    [toggleUseCase, load],
  )

  return {
    locations,
    loading,
    error,
    reload: load,
    create,
    update,
    toggleActive,
  }
}
