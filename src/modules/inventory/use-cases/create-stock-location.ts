import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { StockItemsRepository } from "@/modules/inventory/repositories/stock-items-repository"
import { StockLocationsRepository } from "@/modules/inventory/repositories/stock-locations-repository"
import {
  stockLocationInputSchema,
  type StockLocation,
  type StockLocationInput,
  type StockLocationKind,
} from "@/modules/inventory/schemas/stock-location"

export class CreateStockLocationUseCase {
  private readonly repository: StockLocationsRepository
  private readonly itemsRepository: StockItemsRepository

  constructor(
    repository: StockLocationsRepository = new StockLocationsRepository(),
    itemsRepository: StockItemsRepository = new StockItemsRepository(),
  ) {
    this.repository = repository
    this.itemsRepository = itemsRepository
  }

  async execute(input: StockLocationInput): Promise<Result<StockLocation>> {
    const parsed = stockLocationInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados do local inválidos.")
    }

    const data = parsed.data

    const exists = await this.repository.nameExists(data.name)

    if (exists.error) {
      return Err(getSupabaseErrorMessage(exists.error))
    }

    if (exists.data) {
      return Err("Já existe um local com este nome.")
    }

    const { data: created, error } = await this.repository.create({
      name: data.name,
      kind: data.kind,
      address: data.address ?? null,
      is_active: data.isActive ?? true,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!created) {
      return Err("Não foi possível criar o local.")
    }

    const ensure = await this.itemsRepository.ensureForLocation(created.id)

    if (ensure.error) {
      await this.itemsRepository.deleteByLocation(created.id)
      await this.repository.delete(created.id)
      return Err(getSupabaseErrorMessage(ensure.error))
    }

    return Ok({
      id: created.id,
      name: created.name,
      kind: created.kind as StockLocationKind,
      address: created.address,
      isActive: created.is_active,
      createdAt: created.created_at,
    })
  }
}
