import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { TaxesRepository } from "@/modules/pricing/repositories/taxes-repository"
import {
  type Tax,
  type UpdateTaxInput,
  updateTaxInputSchema,
} from "@/modules/pricing/schemas/tax"

export class UpdateTaxUseCase {
  private readonly repository: TaxesRepository

  constructor(repository: TaxesRepository = new TaxesRepository()) {
    this.repository = repository
  }

  async execute(input: UpdateTaxInput): Promise<Result<Tax>> {
    const parsed = updateTaxInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados do imposto inválidos.")
    }

    const { id, name, kind, rate, isActive } = parsed.data

    const existing = await this.repository.nameExists(name, id)

    if (existing.error) {
      return Err(getSupabaseErrorMessage(existing.error))
    }

    if (existing.data) {
      return Err("Já existe um imposto com este nome.")
    }

    const { data, error } = await this.repository.update(id, {
      name,
      kind: kind ?? null,
      rate,
      is_percentage: true,
      is_active: isActive ?? true,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Imposto não encontrado.")
    }

    return Ok(data)
  }
}
