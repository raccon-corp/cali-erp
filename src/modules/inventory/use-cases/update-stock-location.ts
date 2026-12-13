import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { StockLocationsRepository } from "@/modules/inventory/repositories/stock-locations-repository"
import {
  updateStockLocationInputSchema,
  type StockLocation,
  type UpdateStockLocationInput,
} from "@/modules/inventory/schemas/stock-location"

export class UpdateStockLocationUseCase {
  private readonly repository: StockLocationsRepository

  constructor(
    repository: StockLocationsRepository = new StockLocationsRepository(),
  ) {
    this.repository = repository
  }

  async execute(input: UpdateStockLocationInput): Promise<Result<StockLocation>> {
    const parsed = updateStockLocationInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados do local inválidos.")
    }

    const data = parsed.data

    const exists = await this.repository.nameExists(data.name, data.id)

    if (exists.error) {
      return Err(getSupabaseErrorMessage(exists.error))
    }

    if (exists.data) {
      return Err("Já existe um local com este nome.")
    }

    const { data: updated, error } = await this.repository.update(data.id, {
      name: data.name,
      kind: data.kind,
      address: data.address ?? null,
      is_active: data.isActive ?? true,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!updated) {
      return Err("Local não encontrado.")
    }

    return Ok(updated)
  }
}
