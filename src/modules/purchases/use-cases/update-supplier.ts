import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { SuppliersRepository } from "@/modules/purchases/repositories/suppliers-repository"
import {
  updateSupplierInputSchema,
  type Supplier,
  type UpdateSupplierInput,
} from "@/modules/purchases/schemas/supplier"

export class UpdateSupplierUseCase {
  private readonly repository: SuppliersRepository

  constructor(repository: SuppliersRepository = new SuppliersRepository()) {
    this.repository = repository
  }

  async execute(input: UpdateSupplierInput): Promise<Result<Supplier>> {
    const parsed = updateSupplierInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados do fornecedor inválidos.")
    }

    const data = parsed.data

    if (data.document) {
      const exists = await this.repository.documentExists(data.document, data.id)

      if (exists.error) {
        return Err(getSupabaseErrorMessage(exists.error))
      }

      if (exists.data) {
        return Err("Já existe um fornecedor com este documento.")
      }
    }

    const { data: updated, error } = await this.repository.update(data.id, {
      legal_name: data.legalName,
      trade_name: data.tradeName ?? null,
      document: data.document ?? null,
      email: data.email ?? null,
      phone: data.phone ?? null,
      contact_name: data.contactName ?? null,
      zip_code: data.zipCode ?? null,
      street: data.street ?? null,
      street_number: data.streetNumber ?? null,
      complement: data.complement ?? null,
      district: data.district ?? null,
      city: data.city ?? null,
      state: data.state ?? null,
      payment_terms_days: data.paymentTermsDays ?? 0,
      notes: data.notes ?? null,
      is_active: data.isActive ?? true,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!updated) {
      return Err("Fornecedor não encontrado.")
    }

    return Ok(updated)
  }
}
