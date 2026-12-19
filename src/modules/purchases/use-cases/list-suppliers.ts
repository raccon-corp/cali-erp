import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { SuppliersRepository } from "@/modules/purchases/repositories/suppliers-repository"
import type { Supplier } from "@/modules/purchases/schemas/supplier"

export type ListSuppliersParams = {
  search: string
  status: "all" | "active" | "inactive"
  page: number
  pageSize: number
}

export class ListSuppliersUseCase {
  private readonly repository: SuppliersRepository

  constructor(repository: SuppliersRepository = new SuppliersRepository()) {
    this.repository = repository
  }

  async execute(
    params: ListSuppliersParams,
  ): Promise<Result<{ items: Supplier[]; total: number }>> {
    const { data, total, error } = await this.repository.list(params)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({ items: data, total })
  }
}
