import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { CashSessionsRepository } from "@/modules/sales/repositories/cash-sessions-repository"
import type { CashSessionDetail } from "@/modules/sales/schemas/cash-session"

export class GetOpenCashSessionUseCase {
  private readonly repository: CashSessionsRepository

  constructor(repository: CashSessionsRepository = new CashSessionsRepository()) {
    this.repository = repository
  }

  async execute(): Promise<Result<CashSessionDetail | null>> {
    const { data, error } = await this.repository.findOpen()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(data)
  }
}
