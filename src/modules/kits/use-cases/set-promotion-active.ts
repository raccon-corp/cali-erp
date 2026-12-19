import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PromotionsRepository } from "@/modules/kits/repositories/promotions-repository"
import type { Promotion } from "@/modules/kits/schemas/promotion"

export class SetPromotionActiveUseCase {
  private readonly repository: PromotionsRepository

  constructor(repository: PromotionsRepository = new PromotionsRepository()) {
    this.repository = repository
  }

  async execute(id: string, isActive: boolean): Promise<Result<Promotion>> {
    const result = await this.repository.setActive(id, isActive)

    if (result.error) {
      return Err(getSupabaseErrorMessage(result.error))
    }

    if (!result.data) {
      return Err("Promoção não encontrada.")
    }

    return Ok(result.data)
  }
}
