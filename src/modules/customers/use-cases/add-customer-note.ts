import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { CustomersRepository } from "@/modules/customers/repositories/customers-repository"
import type { CustomerNote } from "@/modules/customers/schemas/customer"

export class AddCustomerNoteUseCase {
  private readonly repository: CustomersRepository

  constructor(repository: CustomersRepository = new CustomersRepository()) {
    this.repository = repository
  }

  async execute(customerId: string, note: string): Promise<Result<CustomerNote>> {
    const trimmed = note.trim()

    if (!trimmed) {
      return Err("Informe o conteúdo da observação.")
    }

    const actor = await getCurrentActor()

    const created = await this.repository.addNote(customerId, trimmed, actor?.id ?? null)

    if (created.error) {
      return Err(getSupabaseErrorMessage(created.error))
    }

    if (!created.data) {
      return Err("Não foi possível registrar a observação.")
    }

    return Ok(created.data)
  }
}
