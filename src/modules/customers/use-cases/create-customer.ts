import { registerActivity } from "@/infra/audit"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { CustomersRepository } from "@/modules/customers/repositories/customers-repository"
import {
  customerInputSchema,
  type Customer,
  type CustomerInput,
} from "@/modules/customers/schemas/customer"

export class CreateCustomerUseCase {
  private readonly repository: CustomersRepository

  constructor(repository: CustomersRepository = new CustomersRepository()) {
    this.repository = repository
  }

  async execute(input: CustomerInput): Promise<Result<Customer>> {
    const parsed = customerInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados inválidos.")
    }

    const data = parsed.data
    const codeResult = await this.repository.nextCode()

    if (codeResult.error) {
      return Err(getSupabaseErrorMessage(codeResult.error))
    }

    if (!codeResult.data) {
      return Err("Não foi possível gerar o código do cliente.")
    }

    const created = await this.repository.create({
      code: codeResult.data,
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

    if (created.error) {
      return Err(getSupabaseErrorMessage(created.error))
    }

    if (!created.data) {
      return Err("Não foi possível criar o cliente.")
    }

    await registerActivity({
      action: "criar_cliente",
      module: "customers",
      entity: "customer",
      entityId: created.data.id,
      description: `Cliente ${created.data.code} criado.`,
    })

    return Ok(created.data)
  }
}
