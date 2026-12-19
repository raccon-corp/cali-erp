import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { CustomersRepository } from "@/modules/customers/repositories/customers-repository"
import {
  customerSegmentInputSchema,
  type CustomerSegment,
  type CustomerSegmentInput,
} from "@/modules/customers/schemas/customer"

export class CreateCustomerSegmentUseCase {
  private readonly repository: CustomersRepository

  constructor(repository: CustomersRepository = new CustomersRepository()) {
    this.repository = repository
  }

  async execute(input: CustomerSegmentInput): Promise<Result<CustomerSegment>> {
    const parsed = customerSegmentInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const created = await this.repository.createSegment({
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      is_active: parsed.data.isActive ?? true,
    })

    if (created.error) {
      return Err(getSupabaseErrorMessage(created.error))
    }

    if (!created.data) {
      return Err("Não foi possível criar o segmento.")
    }

    return Ok(created.data)
  }
}
