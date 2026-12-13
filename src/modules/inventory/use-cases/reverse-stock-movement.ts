import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { StockMovementsRepository } from "@/modules/inventory/repositories/stock-movements-repository"
import { StockVariantsRepository } from "@/modules/inventory/repositories/stock-variants-repository"
import {
  reverseStockMovementInputSchema,
  type ReverseStockMovementInput,
} from "@/modules/inventory/schemas/stock-movement"
import { StockMovementExecutor } from "@/modules/inventory/use-cases/stock-movement-executor"

const REVERSIBLE_TYPES = new Set([
  "entry",
  "exit",
  "loss",
  "damage",
  "return",
  "adjustment",
])

export class ReverseStockMovementUseCase {
  private readonly executor: StockMovementExecutor
  private readonly movementsRepository: StockMovementsRepository
  private readonly variantsRepository: StockVariantsRepository

  constructor(
    executor: StockMovementExecutor = new StockMovementExecutor(),
    movementsRepository: StockMovementsRepository = new StockMovementsRepository(),
    variantsRepository: StockVariantsRepository = new StockVariantsRepository(),
  ) {
    this.executor = executor
    this.movementsRepository = movementsRepository
    this.variantsRepository = variantsRepository
  }

  async execute(
    input: ReverseStockMovementInput,
  ): Promise<Result<{ movementId: string }>> {
    const parsed = reverseStockMovementInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados do estorno inválidos.")
    }

    const { movementId, reason } = parsed.data

    const { data: original, error } =
      await this.movementsRepository.findById(movementId)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!original) {
      return Err("Movimento não encontrado.")
    }

    if (
      original.origin === "transfer" ||
      !REVERSIBLE_TYPES.has(original.type)
    ) {
      return Err("Este tipo de movimentação não pode ser estornado.")
    }

    const alreadyReversed =
      await this.movementsRepository.hasReversal(original.id)

    if (alreadyReversed) {
      return Err("Este movimento já foi estornado.")
    }

    const { data: variant, error: variantError } =
      await this.variantsRepository.findById(original.variant_id)

    if (variantError) {
      return Err(getSupabaseErrorMessage(variantError))
    }

    if (!variant) {
      return Err("Produto não encontrado.")
    }

    const actor = await getCurrentActor()

    if (!actor) {
      return Err("Não foi possível identificar o usuário.")
    }

    const direction = original.direction === -1 ? 1 : -1

    const result = await this.executor.execute({
      variantId: original.variant_id,
      locationId: original.location_id,
      type: original.type,
      direction,
      quantity: original.quantity,
      costOverride: original.unit_cost,
      origin: "manual",
      relatedMovementId: original.id,
      reason,
      createdBy: actor.id,
      variantLabel: variant.sku,
    })

    if (result.error) {
      return result
    }

    return Ok({ movementId: result.data.movementId })
  }
}
