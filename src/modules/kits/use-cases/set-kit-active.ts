import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { KitsRepository } from "@/modules/kits/repositories/kits-repository"
import type { Kit } from "@/modules/kits/schemas/kit"

export class SetKitActiveUseCase {
  private readonly repository: KitsRepository

  constructor(repository: KitsRepository = new KitsRepository()) {
    this.repository = repository
  }

  async execute(id: string, isActive: boolean): Promise<Result<Kit>> {
    const result = await this.repository.setActive(id, isActive)

    if (result.error) {
      return Err(getSupabaseErrorMessage(result.error))
    }

    if (!result.data) {
      return Err("Kit não encontrado.")
    }

    return Ok(result.data)
  }
}
