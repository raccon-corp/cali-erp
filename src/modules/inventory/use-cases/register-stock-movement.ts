import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { getManualDirection } from "@/modules/inventory/lib/stock-calculator"
import { StockVariantsRepository } from "@/modules/inventory/repositories/stock-variants-repository"
import {
  registerStockMovementInputSchema,
  type ManualMovementType,
  type MovementOrigin,
  type RegisterStockMovementInput,
} from "@/modules/inventory/schemas/stock-movement"
import { StockMovementExecutor } from "@/modules/inventory/use-cases/stock-movement-executor"

function manualTypeToOrigin(type: ManualMovementType): MovementOrigin {
  switch (type) {
    case "return":
      return "return"
    case "adjustment":
      return "adjustment"
    default:
      return "manual"
  }
}

export class RegisterStockMovementUseCase {
  private readonly executor: StockMovementExecutor
  private readonly variantsRepository: StockVariantsRepository

  constructor(
    executor: StockMovementExecutor = new StockMovementExecutor(),
    variantsRepository: StockVariantsRepository = new StockVariantsRepository(),
  ) {
    this.executor = executor
    this.variantsRepository = variantsRepository
  }

  async execute(
    input: RegisterStockMovementInput,
  ): Promise<Result<{ movementId: string }>> {
    const parsed = registerStockMovementInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(
        parsed.error.issues[0]?.message ?? "Dados da movimentação inválidos.",
      )
    }

    const data = parsed.data
    const direction = getManualDirection(data.type, data.direction)

    const { data: variant, error: variantError } =
      await this.variantsRepository.findById(data.variantId)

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

    const label =
      variant.attributes !== "—"
        ? `${variant.sku} (${variant.attributes})`
        : variant.sku

    const result = await this.executor.execute({
      variantId: data.variantId,
      locationId: data.locationId,
      type: data.type,
      direction,
      quantity: data.quantity,
      unitCost: data.unitCost,
      origin: manualTypeToOrigin(data.type),
      reason: data.reason,
      movementDate: data.movementDate,
      createdBy: actor.id,
      variantLabel: label,
    })

    if (result.error) {
      return result
    }

    return Ok({ movementId: result.data.movementId })
  }
}
