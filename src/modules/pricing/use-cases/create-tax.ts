import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { TaxesRepository } from "@/modules/pricing/repositories/taxes-repository"
import { taxInputSchema, type Tax, type TaxInput } from "@/modules/pricing/schemas/tax"

export class CreateTaxUseCase {
  private readonly repository: TaxesRepository

  constructor(repository: TaxesRepository = new TaxesRepository()) {
    this.repository = repository
  }

  async execute(input: TaxInput): Promise<Result<Tax>> {
    const parsed = taxInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados do imposto inválidos.")
    }

    const { name, kind, rate, isActive } = parsed.data

    const existing = await this.repository.nameExists(name)

    if (existing.error) {
      return Err(getSupabaseErrorMessage(existing.error))
    }

    if (existing.data) {
      return Err("Já existe um imposto com este nome.")
    }

    const { data, error } = await this.repository.create({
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
      return Err("Não foi possível criar o imposto.")
    }

    return Ok(data)
  }
}
