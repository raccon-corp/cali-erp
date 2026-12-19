import { registerActivity } from "@/infra/audit"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ImportExportRepository } from "@/modules/settings/repositories/import-export-repository"
import {
  buildHeaderIndex,
  pickField,
  type SpreadsheetRow,
} from "@/modules/settings/lib/import-export"
import type { ImportSummary } from "@/modules/settings/use-cases/import-customers"

const LEGAL_NAME_ALIASES = [
  "razao_social",
  "nome",
  "fornecedor",
  "nome_fornecedor",
]
const TRADE_NAME_ALIASES = ["nome_fantasia", "fantasia"]
const DOCUMENT_ALIASES = ["documento", "cpf_cnpj", "cpf", "cnpj"]
const EMAIL_ALIASES = ["email", "e_mail"]
const PHONE_ALIASES = ["telefone", "telefone_fixo", "fone"]
const CONTACT_ALIASES = ["contato", "nome_contato"]
const ZIP_ALIASES = ["cep"]
const STREET_ALIASES = ["logradouro", "endereco", "rua"]
const STREET_NUMBER_ALIASES = ["numero", "numero_logradouro"]
const COMPLEMENT_ALIASES = ["complemento"]
const DISTRICT_ALIASES = ["bairro"]
const CITY_ALIASES = ["cidade", "municipio"]
const STATE_ALIASES = ["uf", "estado"]
const PAYMENT_TERMS_ALIASES = [
  "prazo_pagamento_dias",
  "prazo_pagamento",
  "prazo",
]
const NOTES_ALIASES = ["observacoes", "obs", "notas"]

function parsePaymentTermsDays(raw: string): number {
  const parsed = Number.parseInt(raw, 10)

  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0
}

export class ImportSuppliersUseCase {
  private readonly repository: ImportExportRepository

  constructor(
    repository: ImportExportRepository = new ImportExportRepository(),
  ) {
    this.repository = repository
  }

  async execute(rows: SpreadsheetRow[]): Promise<Result<ImportSummary>> {
    const summary: ImportSummary = { total: rows.length, imported: 0, errors: [] }

    for (let index = 0; index < rows.length; index++) {
      const rowNumber = index + 2
      const row = rows[index]
      const headerIndex = buildHeaderIndex(row)

      const legalName = pickField(row, headerIndex, LEGAL_NAME_ALIASES)

      if (!legalName) {
        summary.errors.push({
          row: rowNumber,
          message: "Razão social não informada.",
        })
        continue
      }

      const document = pickField(row, headerIndex, DOCUMENT_ALIASES) || null

      if (document) {
        const existing = await this.repository.findSupplierByDocument(document)

        if (existing.error) {
          return Err(getSupabaseErrorMessage(existing.error))
        }

        if (existing.data) {
          summary.errors.push({
            row: rowNumber,
            message: "Documento já cadastrado.",
          })
          continue
        }
      }

      const { error } = await this.repository.insertSupplier({
        legal_name: legalName,
        trade_name: pickField(row, headerIndex, TRADE_NAME_ALIASES) || null,
        document,
        email: pickField(row, headerIndex, EMAIL_ALIASES) || null,
        phone: pickField(row, headerIndex, PHONE_ALIASES) || null,
        contact_name: pickField(row, headerIndex, CONTACT_ALIASES) || null,
        zip_code: pickField(row, headerIndex, ZIP_ALIASES) || null,
        street: pickField(row, headerIndex, STREET_ALIASES) || null,
        street_number: pickField(row, headerIndex, STREET_NUMBER_ALIASES) || null,
        complement: pickField(row, headerIndex, COMPLEMENT_ALIASES) || null,
        district: pickField(row, headerIndex, DISTRICT_ALIASES) || null,
        city: pickField(row, headerIndex, CITY_ALIASES) || null,
        state: pickField(row, headerIndex, STATE_ALIASES) || null,
        payment_terms_days: parsePaymentTermsDays(
          pickField(row, headerIndex, PAYMENT_TERMS_ALIASES),
        ),
        notes: pickField(row, headerIndex, NOTES_ALIASES) || null,
        is_active: true,
      })

      if (error) {
        summary.errors.push({
          row: rowNumber,
          message: getSupabaseErrorMessage(error),
        })
        continue
      }

      summary.imported += 1
    }

    await registerActivity({
      action: "import",
      module: "settings",
      entity: "suppliers",
      description: `Importação de fornecedores: ${summary.imported} importados, ${summary.errors.length} com erro.`,
    })

    return Ok(summary)
  }
}
