import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import {
  applyMovement,
  roundQuantity,
  type StockState,
} from "@/modules/inventory/lib/stock-calculator"
import { StockItemsRepository } from "@/modules/inventory/repositories/stock-items-repository"
import { StockMovementsRepository } from "@/modules/inventory/repositories/stock-movements-repository"
import type {
  MovementOrigin,
  StockMovementType,
} from "@/modules/inventory/schemas/stock-movement"

export type ExecuteStockMovementInput = {
  variantId: string
  locationId: string
  type: StockMovementType
  direction: 1 | -1
  quantity: number
  unitCost?: number
  costOverride?: number
  origin: MovementOrigin
  originId?: string | null
  stockTransferId?: string | null
  relatedMovementId?: string | null
  reason?: string | null
  movementDate?: string
  createdBy: string | null
  variantLabel: string
}

export type ExecuteStockMovementResult = {
  movementId: string
  state: StockState
  unitCost: number
  totalCost: number
}

/**
 * Persiste uma movimentação de estoque mantendo o saldo do stock_item
 * e o histórico de movimentações o mais consistentes possível.
 *
 * Como o projeto não usa funções RPC, a operação é feita em chamadas
 * sequenciais com atualização otimista do saldo e compensação (restauração
 * do saldo) caso a inserção do histórico falhe.
 */
export class StockMovementExecutor {
  private readonly itemsRepository: StockItemsRepository
  private readonly movementsRepository: StockMovementsRepository

  constructor(
    itemsRepository: StockItemsRepository = new StockItemsRepository(),
    movementsRepository: StockMovementsRepository = new StockMovementsRepository(),
  ) {
    this.itemsRepository = itemsRepository
    this.movementsRepository = movementsRepository
  }

  async execute(
    input: ExecuteStockMovementInput,
  ): Promise<Result<ExecuteStockMovementResult>> {
    const { data: stockItem, error: findError } =
      await this.itemsRepository.findOrCreate(input.variantId, input.locationId)

    if (findError) {
      return Err(getSupabaseErrorMessage(findError))
    }

    if (!stockItem) {
      return Err("Não foi possível localizar o saldo do estoque.")
    }

    const current: StockState = {
      quantity: stockItem.quantity,
      reservedQuantity: stockItem.reserved_quantity,
      averageCost: stockItem.average_cost,
      totalValue: stockItem.total_value,
    }

    const applied = applyMovement({
      current,
      direction: input.direction,
      quantity: input.quantity,
      unitCost: input.unitCost,
      costOverride: input.costOverride,
    })

    if (!applied.ok) {
      return Err(
        `Não foi possível movimentar ${input.variantLabel}: ${applied.message}`,
      )
    }

    const {
      data: updated,
      error: updateError,
      conflict,
    } = await this.itemsRepository.updateWithVersion(
      stockItem.id,
      current.quantity,
      current.reservedQuantity,
      {
        quantity: applied.state.quantity,
        reserved_quantity: applied.state.reservedQuantity,
        average_cost: applied.state.averageCost,
        total_value: applied.state.totalValue,
      },
    )

    if (updateError) {
      return Err(getSupabaseErrorMessage(updateError))
    }

    if (conflict || !updated) {
      return Err(
        "O saldo foi alterado por outra operação. Atualize a tela e tente novamente.",
      )
    }

    const movementDate = input.movementDate ?? new Date().toISOString()

    const { data: movement, error: insertError } =
      await this.movementsRepository.insert({
        variant_id: input.variantId,
        location_id: input.locationId,
        type: input.type,
        direction: input.direction,
        quantity: roundQuantity(input.quantity),
        unit_cost: applied.unitCost,
        total_cost: applied.totalCost,
        balance_quantity: applied.state.quantity,
        balance_average_cost: applied.state.averageCost,
        movement_date: movementDate,
        origin: input.origin,
        origin_id: input.originId ?? null,
        stock_transfer_id: input.stockTransferId ?? null,
        related_movement_id: input.relatedMovementId ?? null,
        reason: input.reason ?? null,
        created_by: input.createdBy,
      })

    if (insertError || !movement) {
      await this.itemsRepository.updateState(stockItem.id, current)
      return Err(getSupabaseErrorMessage(insertError))
    }

    return Ok({
      movementId: movement.id,
      state: applied.state,
      unitCost: applied.unitCost,
      totalCost: applied.totalCost,
    })
  }
}
