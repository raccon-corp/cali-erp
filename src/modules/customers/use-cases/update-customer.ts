import { registerActivity } from "@/infra/audit"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { CustomersRepository } from "@/modules/customers/repositories/customers-repository"
import {
  type Customer,
  updateCustomerInputSchema,
  type UpdateCustomerInput,
} from "@/modules/customers/schemas/customer"

export class UpdateCustomerUseCase {
  private readonly repository: CustomersRepository

  constructor(repository: CustomersRepository = new CustomersRepository()) {
    this.repository = repository
  }

  async execute(input: UpdateCustomerInput): Promise<Result<Customer>> {
    const parsed = updateCustomerInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const data = parsed.data

    const updated = await this.repository.update(data.id, {
      type: data.type,
      name: data.name,
      trade_name: data.tradeName ?? null,
      document: data.document ?? null,
      email: data.email ?? null,
      phone: data.phone ?? null,
      mobile: data.mobile ?? null,
      birth_date: data.birthDate ?? null,
      zip_code: data.zipCode ?? null,
      street: data.street ?? null,
      street_number: data.streetNumber ?? null,
      complement: data.complement ?? null,
      district: data.district ?? null,
      city: data.city ?? null,
      state: data.state ?? null,
      notes: data.notes ?? null,
      is_active: data.isActive ?? true,
    })

    if (updated.error) {
      return Err(getSupabaseErrorMessage(updated.error))
    }

    if (!updated.data) {
      return Err("Cliente não encontrado.")
    }

    await registerActivity({
      action: "atualizar_cliente",
      module: "customers",
      entity: "customer",
      entityId: updated.data.id,
      description: `Cliente ${updated.data.code} atualizado.`,
    })

    return Ok(updated.data)
  }
}
