import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PromotionsRepository } from "@/modules/kits/repositories/promotions-repository"
import type { PromotionDetail } from "@/modules/kits/schemas/promotion"

export class GetPromotionUseCase {
  private readonly repository: PromotionsRepository

  constructor(repository: PromotionsRepository = new PromotionsRepository()) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<PromotionDetail>> {
    const { data, error } = await this.repository.findById(id)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!data) {
      return Err("Promoção não encontrada.")
    }

    return Ok(data)
  }
}
