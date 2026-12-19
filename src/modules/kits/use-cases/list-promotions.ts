import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { PromotionsRepository } from "@/modules/kits/repositories/promotions-repository"
import type { PromotionListItem } from "@/modules/kits/schemas/promotion"

export type ListPromotionsOutput = {
  items: PromotionListItem[]
  total: number
}

export type ListPromotionsParams = {
  search: string
  status: "all" | "active" | "inactive"
  page: number
  pageSize: number
}

export class ListPromotionsUseCase {
  private readonly repository: PromotionsRepository

  constructor(repository: PromotionsRepository = new PromotionsRepository()) {
    this.repository = repository
  }

  async execute(params: ListPromotionsParams): Promise<Result<ListPromotionsOutput>> {
    const { data, total, error } = await this.repository.list(params)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total })
  }
}
