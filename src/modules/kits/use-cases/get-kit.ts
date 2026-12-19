import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { KitsRepository } from "@/modules/kits/repositories/kits-repository"
import type { KitDetail } from "@/modules/kits/schemas/kit"

export class GetKitUseCase {
  private readonly repository: KitsRepository

  constructor(repository: KitsRepository = new KitsRepository()) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<KitDetail>> {
    const { data, error } = await this.repository.findById(id)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Kit não encontrado.")
    }

    return Ok(data)
  }
}
