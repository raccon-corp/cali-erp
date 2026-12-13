import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import {
  applyMovement,
  roundCurrency,
  roundQuantity,
  type StockState,
} from "@/modules/inventory/lib/stock-calculator"
import { StockItemsRepository } from "@/modules/inventory/repositories/stock-items-repository"
import { StockLocationsRepository } from "@/modules/inventory/repositories/stock-locations-repository"
import { StockMovementsRepository } from "@/modules/inventory/repositories/stock-movements-repository"
import { StockTransfersRepository } from "@/modules/inventory/repositories/stock-transfers-repository"
import { StockVariantsRepository } from "@/modules/inventory/repositories/stock-variants-repository"
import {
  createStockTransferInputSchema,
  type CreateStockTransferInput,
} from "@/modules/inventory/schemas/stock-transfer"

type TransferOp = {
  variantId: string
  quantity: number
  unitCost: number
  fromStockItemId: string | null
  toStockItemId: string
  originBefore: StockState
  originAfter: StockState
  destBefore: StockState
  destAfter: StockState
}

function generateTransferCode(): string {
  const stamp = Date.now().toString(36).toUpperCase()
  const suffix = crypto.randomUUID().slice(0, 4).toUpperCase()

  return `TRF-${stamp}-${suffix}`
}

export class CreateStockTransferUseCase {
  private readonly locationsRepository: StockLocationsRepository
  private readonly itemsRepository: StockItemsRepository
  private readonly movementsRepository: StockMovementsRepository
  private readonly transfersRepository: StockTransfersRepository
  private readonly variantsRepository: StockVariantsRepository

  constructor(
    locationsRepository: StockLocationsRepository = new StockLocationsRepository(),
    itemsRepository: StockItemsRepository = new StockItemsRepository(),
    movementsRepository: StockMovementsRepository = new StockMovementsRepository(),
    transfersRepository: StockTransfersRepository = new StockTransfersRepository(),
    variantsRepository: StockVariantsRepository = new StockVariantsRepository(),
  ) {
    this.locationsRepository = locationsRepository
    this.itemsRepository = itemsRepository
    this.movementsRepository = movementsRepository
    this.transfersRepository = transfersRepository
    this.variantsRepository = variantsRepository
  }

  async execute(
    input: CreateStockTransferInput,
  ): Promise<Result<{ transferId: string }>> {
    const parsed = createStockTransferInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(
        parsed.error.issues[0]?.message ?? "Dados da transferência inválidos.",
      )
    }

    const { fromLocationId, toLocationId, notes, items } = parsed.data

    const actor = await getCurrentActor()

    if (!actor) {
      return Err("Não foi possível identificar o usuário.")
    }

    const [fromLocation, toLocation] = await Promise.all([
      this.locationsRepository.findById(fromLocationId),
      this.locationsRepository.findById(toLocationId),
    ])

    if (fromLocation.error) {
      return Err(getSupabaseErrorMessage(fromLocation.error))
    }

    if (toLocation.error) {
      return Err(getSupabaseErrorMessage(toLocation.error))
    }

    if (!fromLocation.data || !toLocation.data) {
      return Err("Local de origem ou destino não encontrado.")
    }

    if (!fromLocation.data.isActive || !toLocation.data.isActive) {
      return Err("A transferência exige locais ativos.")
    }

    const { data: variants, error: variantsError } =
      await this.variantsRepository.findManyByIds(
        items.map((item) => item.variantId),
      )

    if (variantsError) {
      return Err(getSupabaseErrorMessage(variantsError))
    }

    const variantMap = new Map(
      (variants ?? []).map((variant) => [variant.variantId, variant]),
    )

    for (const item of items) {
      if (!variantMap.has(item.variantId)) {
        return Err("Um dos produtos da transferência não foi encontrado.")
      }
    }

    const operations: TransferOp[] = []

    for (const item of items) {
      const variant = variantMap.get(item.variantId)!
      const fromStock = await this.itemsRepository.findByVariantAndLocation(
        item.variantId,
        fromLocationId,
      )

      if (fromStock.error) {
        return Err(getSupabaseErrorMessage(fromStock.error))
      }

      const originState: StockState = fromStock.data
        ? {
            quantity: fromStock.data.quantity,
            reservedQuantity: fromStock.data.reserved_quantity,
            averageCost: fromStock.data.average_cost,
            totalValue: fromStock.data.total_value,
          }
        : { quantity: 0, reservedQuantity: 0, averageCost: 0, totalValue: 0 }

      const available = roundQuantity(
        originState.quantity - originState.reservedQuantity,
      )

      if (item.quantity > available) {
        return Err(
          `Estoque insuficiente para ${variant.sku}: disponível ${available}.`,
        )
      }

      const unitCost = originState.averageCost

      const toStock = await this.itemsRepository.findOrCreate(
        item.variantId,
        toLocationId,
      )

      if (toStock.error) {
        return Err(getSupabaseErrorMessage(toStock.error))
      }

      if (!toStock.data) {
        return Err("Não foi possível localizar o saldo de destino.")
      }

      const destState: StockState = {
        quantity: toStock.data.quantity,
        reservedQuantity: toStock.data.reserved_quantity,
        averageCost: toStock.data.average_cost,
        totalValue: toStock.data.total_value,
      }

      const originApplied = applyMovement({
        current: originState,
        direction: -1,
        quantity: item.quantity,
      })

      if (!originApplied.ok) {
        return Err(
          `Estoque insuficiente para ${variant.sku}: ${originApplied.message}`,
        )
      }

      const destApplied = applyMovement({
        current: destState,
        direction: 1,
        quantity: item.quantity,
        unitCost,
      })

      if (!destApplied.ok) {
        return Err("Não foi possível calcular a entrada no destino.")
      }

      operations.push({
        variantId: item.variantId,
        quantity: item.quantity,
        unitCost,
        fromStockItemId: fromStock.data?.id ?? null,
        toStockItemId: toStock.data.id,
        originBefore: originState,
        originAfter: originApplied.state,
        destBefore: destState,
        destAfter: destApplied.state,
      })
    }

    const code = generateTransferCode()
    const { data: header, error: headerError } =
      await this.transfersRepository.createHeader({
        code,
        from_location_id: fromLocationId,
        to_location_id: toLocationId,
        status: "draft",
        requested_by: actor.id,
        notes: notes ?? null,
      })

    if (headerError || !header) {
      return Err(
        getSupabaseErrorMessage(headerError) ??
          "Não foi possível criar a transferência.",
      )
    }

    const transferId = header.id

    const { error: itemsError } = await this.transfersRepository.createItems(
      operations.map((op) => ({
        transfer_id: transferId,
        variant_id: op.variantId,
        quantity: roundQuantity(op.quantity),
        unit_cost: roundCurrency(op.unitCost),
        total_cost: roundCurrency(op.quantity * op.unitCost),
      })),
    )

    if (itemsError) {
      await this.transfersRepository.setStatus(transferId, "cancelled", null)
      return Err(getSupabaseErrorMessage(itemsError))
    }

    const movementDate = new Date().toISOString()

    for (let i = 0; i < operations.length; i++) {
      const op = operations[i]
      const legError = await this.executeLeg(
        op,
        transferId,
        fromLocationId,
        toLocationId,
        movementDate,
        actor.id,
      )

      if (legError) {
        await this.rollback(operations.slice(0, i))
        await this.transfersRepository.setStatus(transferId, "cancelled", null)
        return Err(legError)
      }
    }

    const { error: completeError } = await this.transfersRepository.setStatus(
      transferId,
      "completed",
      new Date().toISOString(),
    )

    if (completeError) {
      await this.rollback(operations)
      await this.transfersRepository.setStatus(transferId, "cancelled", null)
      return Err(getSupabaseErrorMessage(completeError))
    }

    return Ok({ transferId })
  }

  private async executeLeg(
    op: TransferOp,
    transferId: string,
    fromLocationId: string,
    toLocationId: string,
    movementDate: string,
    createdBy: string,
  ): Promise<string | null> {
    if (op.fromStockItemId) {
      const { error: fromUpdateError } = await this.itemsRepository.updateState(
        op.fromStockItemId,
        op.originAfter,
      )

      if (fromUpdateError) {
        return getSupabaseErrorMessage(fromUpdateError)
      }

      const { error: fromMovError } = await this.movementsRepository.insert({
        variant_id: op.variantId,
        location_id: fromLocationId,
        type: "transfer_out",
        direction: -1,
        quantity: roundQuantity(op.quantity),
        unit_cost: roundCurrency(op.unitCost),
        total_cost: roundCurrency(op.quantity * op.unitCost),
        balance_quantity: op.originAfter.quantity,
        balance_average_cost: op.originAfter.averageCost,
        movement_date: movementDate,
        origin: "transfer",
        origin_id: transferId,
        stock_transfer_id: transferId,
        created_by: createdBy,
      })

      if (fromMovError) {
        await this.itemsRepository.updateState(op.fromStockItemId, op.originBefore)
        return getSupabaseErrorMessage(fromMovError)
      }
    }

    const { error: toUpdateError } = await this.itemsRepository.updateState(
      op.toStockItemId,
      op.destAfter,
    )

    if (toUpdateError) {
      if (op.fromStockItemId) {
        await this.itemsRepository.updateState(op.fromStockItemId, op.originBefore)
      }
      return getSupabaseErrorMessage(toUpdateError)
    }

    const { error: toMovError } = await this.movementsRepository.insert({
      variant_id: op.variantId,
      location_id: toLocationId,
      type: "transfer_in",
      direction: 1,
      quantity: roundQuantity(op.quantity),
      unit_cost: roundCurrency(op.unitCost),
      total_cost: roundCurrency(op.quantity * op.unitCost),
      balance_quantity: op.destAfter.quantity,
      balance_average_cost: op.destAfter.averageCost,
      movement_date: movementDate,
      origin: "transfer",
      origin_id: transferId,
      stock_transfer_id: transferId,
      created_by: createdBy,
    })

    if (toMovError) {
      if (op.fromStockItemId) {
        await this.itemsRepository.updateState(op.fromStockItemId, op.originBefore)
      }
      await this.itemsRepository.updateState(op.toStockItemId, op.destBefore)
      return getSupabaseErrorMessage(toMovError)
    }

    return null
  }

  private async rollback(operations: TransferOp[]): Promise<void> {
    for (const op of operations) {
      if (op.fromStockItemId) {
        await this.itemsRepository.updateState(op.fromStockItemId, op.originBefore)
      }
      await this.itemsRepository.updateState(op.toStockItemId, op.destBefore)
    }
  }
}
