import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { KitsRepository } from "@/modules/kits/repositories/kits-repository"
import type { KitListItem } from "@/modules/kits/schemas/kit"

export type ListKitsOutput = {
  items: KitListItem[]
  total: number
}

export type ListKitsParams = {
  search: string
  status: "all" | "active" | "inactive"
  page: number
  pageSize: number
}

export class ListKitsUseCase {
  private readonly repository: KitsRepository

  constructor(repository: KitsRepository = new KitsRepository()) {
    this.repository = repository
  }

  async execute(params: ListKitsParams): Promise<Result<ListKitsOutput>> {
    const { data, total, error } = await this.repository.list(params)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total })
  }
}
