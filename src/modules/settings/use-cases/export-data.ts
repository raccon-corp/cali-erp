import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ImportExportRepository } from "@/modules/settings/repositories/import-export-repository"
import type { ExportRow } from "@/modules/settings/lib/import-export"

export type ExportEntity = "products" | "customers" | "suppliers"

export type ExportResult = {
  filename: string
  rows: ExportRow[]
}

export class ExportDataUseCase {
  private readonly repository: ImportExportRepository

  constructor(
    repository: ImportExportRepository = new ImportExportRepository(),
  ) {
    this.repository = repository
  }

  async execute(entity: ExportEntity): Promise<Result<ExportResult>> {
    if (entity === "products") {
      return this.exportProducts()
    }

    if (entity === "customers") {
      return this.exportCustomers()
    }

    return this.exportSuppliers()
  }

  private async exportProducts(): Promise<Result<ExportResult>> {
    const [productsResult, variantsResult] = await Promise.all([
      this.repository.listProducts(),
      this.repository.listProductVariants(),
    ])

    if (productsResult.error) {
      return Err(getSupabaseErrorMessage(productsResult.error))
    }

    if (variantsResult.error) {
      return Err(getSupabaseErrorMessage(variantsResult.error))
    }

    const variantsByProduct = new Map<string, typeof variantsResult.data>()

    for (const variant of variantsResult.data) {
      const list = variantsByProduct.get(variant.product_id) ?? []
      list.push(variant)
      variantsByProduct.set(variant.product_id, list)
    }

    const rows: ExportRow[] = []

    for (const product of productsResult.data) {
      const variants = variantsByProduct.get(product.id) ?? []

      if (variants.length === 0) {
        rows.push({
          codigo: product.code,
          nome: product.name,
          marca: product.brand,
          unidade: product.unit,
          ativo: product.is_active,
          sku: "",
          codigo_barras: "",
          cor: null,
          tamanho: null,
          modelo: null,
          preco_custo: 0,
          custo_adicional: 0,
          aliquota: 0,
          margem_desejada: 0,
          markup: 0,
          preco_sugerido: 0,
          preco_venda: 0,
          preco_minimo: 0,
        })
        continue
      }

      for (const variant of variants) {
        rows.push({
          codigo: product.code,
          nome: product.name,
          marca: product.brand,
          unidade: product.unit,
          ativo: product.is_active && variant.is_active,
          sku: variant.sku,
          codigo_barras: variant.barcode,
          cor: variant.color,
          tamanho: variant.size,
          modelo: variant.model,
          preco_custo: variant.purchase_cost,
          custo_adicional: variant.additional_cost,
          aliquota: variant.tax_rate,
          margem_desejada: variant.desired_margin_percent,
          markup: variant.markup_percent,
          preco_sugerido: variant.suggested_price,
          preco_venda: variant.sale_price,
          preco_minimo: variant.min_price,
        })
      }
    }

    return Ok({ filename: "produtos", rows })
  }

  private async exportCustomers(): Promise<Result<ExportResult>> {
    const { data, error } = await this.repository.listCustomers()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    const rows: ExportRow[] = data.map((customer) => ({
      codigo: customer.code,
      tipo: customer.type === "company" ? "empresa" : "pessoa",
      nome: customer.name,
      nome_fantasia: customer.trade_name,
      documento: customer.document,
      email: customer.email,
      telefone: customer.phone,
      celular: customer.mobile,
      cep: customer.zip_code,
      logradouro: customer.street,
      numero: customer.street_number,
      complemento: customer.complement,
      bairro: customer.district,
      cidade: customer.city,
      uf: customer.state,
      observacoes: customer.notes,
      ativo: customer.is_active,
    }))

    return Ok({ filename: "clientes", rows })
  }

  private async exportSuppliers(): Promise<Result<ExportResult>> {
    const { data, error } = await this.repository.listSuppliers()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    const rows: ExportRow[] = data.map((supplier) => ({
      razao_social: supplier.legal_name,
      nome_fantasia: supplier.trade_name,
      documento: supplier.document,
      email: supplier.email,
      telefone: supplier.phone,
      contato: supplier.contact_name,
      cep: supplier.zip_code,
      logradouro: supplier.street,
      numero: supplier.street_number,
      complemento: supplier.complement,
      bairro: supplier.district,
      cidade: supplier.city,
      uf: supplier.state,
      prazo_pagamento_dias: supplier.payment_terms_days,
      observacoes: supplier.notes,
      ativo: supplier.is_active,
    }))

    return Ok({ filename: "fornecedores", rows })
  }
}
