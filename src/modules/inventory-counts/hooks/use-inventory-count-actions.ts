import * as React from "react"

import type { Result } from "@/lib/result"
import type { StockVariantSearchResult } from "@/modules/inventory/schemas/stock-variant"
import type { RecordInventoryCountInput } from "@/modules/inventory-counts/schemas/inventory-count"
import { ApproveInventoryCountUseCase } from "@/modules/inventory-counts/use-cases/approve-inventory-count"
import { CancelInventoryCountUseCase } from "@/modules/inventory-counts/use-cases/cancel-inventory-count"
import { FinishInventoryCountUseCase } from "@/modules/inventory-counts/use-cases/finish-inventory-count"
import { RecordInventoryCountUseCase } from "@/modules/inventory-counts/use-cases/record-inventory-count"
import { StartInventoryCountUseCase } from "@/modules/inventory-counts/use-cases/start-inventory-count"
import { SearchStockVariantsUseCase } from "@/modules/inventory/use-cases/search-stock-variants"

export type ActionKey = "start" | "finish" | "approve" | "cancel" | "record"

export function useInventoryCountActions(reload: () => void) {
  const startUseCase = React.useMemo(() => new StartInventoryCountUseCase(), [])
  const finishUseCase = React.useMemo(() => new FinishInventoryCountUseCase(), [])
  const approveUseCase = React.useMemo(
    () => new ApproveInventoryCountUseCase(),
    [],
  )
  const cancelUseCase = React.useMemo(() => new CancelInventoryCountUseCase(), [])
  const recordUseCase = React.useMemo(
    () => new RecordInventoryCountUseCase(),
    [],
  )
  const searchUseCase = React.useMemo(
    () => new SearchStockVariantsUseCase(),
    [],
  )

  const [pending, setPending] = React.useState<ActionKey | null>(null)

  const run = React.useCallback(
    async (key: ActionKey, action: () => Promise<Result<unknown>>) => {
      setPending(key)
      const result = await action()
      setPending(null)

      if (!result.error) {
        reload()
      }

      return result
    },
    [reload],
  )

  const start = React.useCallback(
    (id: string) => run("start", () => startUseCase.execute(id)),
    [run, startUseCase],
  )

  const finish = React.useCallback(
    (id: string) => run("finish", () => finishUseCase.execute(id)),
    [run, finishUseCase],
  )

  const approve = React.useCallback(
    (id: string) => run("approve", () => approveUseCase.execute(id)),
    [run, approveUseCase],
  )

  const cancel = React.useCallback(
    (id: string) => run("cancel", () => cancelUseCase.execute(id)),
    [run, cancelUseCase],
  )

  const record = React.useCallback(
    (input: RecordInventoryCountInput) =>
      run("record", () => recordUseCase.execute(input)),
    [run, recordUseCase],
  )

  const searchVariant = React.useCallback(
    (term: string): Promise<Result<StockVariantSearchResult[]>> =>
      searchUseCase.execute(term, null),
    [searchUseCase],
  )

  return {
    pending,
    start,
    finish,
    approve,
    cancel,
    record,
    searchVariant,
  }
}
