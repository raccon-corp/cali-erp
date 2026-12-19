import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { CustomersRepository } from "@/modules/customers/repositories/customers-repository"
import {
  type CustomerSegment,
  updateCustomerSegmentInputSchema,
  type UpdateCustomerSegmentInput,
} from "@/modules/customers/schemas/customer"

export class UpdateCustomerSegmentUseCase {
  private readonly repository: CustomersRepository

  constructor(repository: CustomersRepository = new CustomersRepository()) {
    this.repository = repository
  }

  async execute(input: UpdateCustomerSegmentInput): Promise<Result<CustomerSegment>> {
    const parsed = updateCustomerSegmentInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const updated = await this.repository.updateSegment(parsed.data.id, {
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      is_active: parsed.data.isActive ?? true,
    })

    if (updated.error) {
      return Err(getSupabaseErrorMessage(updated.error))
    }

    if (!updated.data) {
      return Err("Segmento não encontrado.")
    }

    return Ok(updated.data)
  }
}
