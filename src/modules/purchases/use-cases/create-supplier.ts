import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { SuppliersRepository } from "@/modules/purchases/repositories/suppliers-repository"
import {
  supplierInputSchema,
  type Supplier,
  type SupplierInput,
} from "@/modules/purchases/schemas/supplier"

export class CreateSupplierUseCase {
  private readonly repository: SuppliersRepository

  constructor(repository: SuppliersRepository = new SuppliersRepository()) {
    this.repository = repository
  }

  async execute(input: SupplierInput): Promise<Result<Supplier>> {
    const parsed = supplierInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados do fornecedor inválidos.")
    }

    const data = parsed.data

    if (data.document) {
      const exists = await this.repository.documentExists(data.document)

      if (exists.error) {
        return Err(getSupabaseErrorMessage(exists.error))
      }

      if (exists.data) {
        return Err("Já existe um fornecedor com este documento.")
      }
    }

    const { data: created, error } = await this.repository.create({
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

    if (!created) {
      return Err("Não foi possível criar o fornecedor.")
    }

    return Ok({
      id: created.id,
      legalName: created.legal_name,
      tradeName: created.trade_name,
      document: created.document,
      email: created.email,
      phone: created.phone,
      contactName: created.contact_name,
      zipCode: created.zip_code,
      street: created.street,
      streetNumber: created.street_number,
      complement: created.complement,
      district: created.district,
      city: created.city,
      state: created.state,
      paymentTermsDays: created.payment_terms_days,
      notes: created.notes,
      isActive: created.is_active,
      createdAt: created.created_at,
      updatedAt: created.updated_at,
    })
  }
}
