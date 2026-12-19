import { registerActivity } from "@/infra/audit"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ImportExportRepository } from "@/modules/settings/repositories/import-export-repository"
import {
  buildHeaderIndex,
  pickField,
  type SpreadsheetRow,
} from "@/modules/settings/lib/import-export"

export type ImportRowError = { row: number; message: string }

export type ImportSummary = {
  total: number
  imported: number
  errors: ImportRowError[]
}

const NAME_ALIASES = ["nome", "nome_cliente", "razao_social", "cliente"]
const TRADE_NAME_ALIASES = ["nome_fantasia", "fantasia"]
const TYPE_ALIASES = ["tipo", "tipo_pessoa"]
const DOCUMENT_ALIASES = ["documento", "cpf_cnpj", "cpf", "cnpj"]
const CODE_ALIASES = ["codigo", "code"]
const EMAIL_ALIASES = ["email", "e_mail"]
const PHONE_ALIASES = ["telefone", "telefone_fixo", "fone"]
const MOBILE_ALIASES = ["celular", "whatsapp", "telefone_celular"]
const ZIP_ALIASES = ["cep"]
const STREET_ALIASES = ["logradouro", "endereco", "rua"]
const STREET_NUMBER_ALIASES = ["numero", "numero_logradouro"]
const COMPLEMENT_ALIASES = ["complemento"]
const DISTRICT_ALIASES = ["bairro"]
const CITY_ALIASES = ["cidade", "municipio"]
const STATE_ALIASES = ["uf", "estado"]
const NOTES_ALIASES = ["observacoes", "obs", "notas"]

function resolveType(raw: string): "person" | "company" {
  const value = raw.toLowerCase()

  if (
    value === "empresa" ||
    value === "company" ||
    value === "j" ||
    value === "juridica" ||
    value === "jurídica" ||
    value === "pj"
  ) {
    return "company"
  }

  return "person"
}

export class ImportCustomersUseCase {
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

      const name = pickField(row, headerIndex, NAME_ALIASES)

      if (!name) {
        summary.errors.push({ row: rowNumber, message: "Nome não informado." })
        continue
      }

      const document = pickField(row, headerIndex, DOCUMENT_ALIASES) || null

      if (document) {
        const existing = await this.repository.findCustomerByDocument(document)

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

      const codeInput = pickField(row, headerIndex, CODE_ALIASES) || null

      if (codeInput) {
        const existing = await this.repository.findCustomerByCode(codeInput)

        if (existing.error) {
          return Err(getSupabaseErrorMessage(existing.error))
        }

        if (existing.data) {
          summary.errors.push({
            row: rowNumber,
            message: "Código já cadastrado.",
          })
          continue
        }
      }

      const code = codeInput ?? `IMP-${Date.now()}-${index}`

      const { error } = await this.repository.insertCustomer({
        code,
        type: resolveType(pickField(row, headerIndex, TYPE_ALIASES)),
        name,
        trade_name: pickField(row, headerIndex, TRADE_NAME_ALIASES) || null,
        document,
        email: pickField(row, headerIndex, EMAIL_ALIASES) || null,
        phone: pickField(row, headerIndex, PHONE_ALIASES) || null,
        mobile: pickField(row, headerIndex, MOBILE_ALIASES) || null,
        birth_date: null,
        zip_code: pickField(row, headerIndex, ZIP_ALIASES) || null,
        street: pickField(row, headerIndex, STREET_ALIASES) || null,
        street_number: pickField(row, headerIndex, STREET_NUMBER_ALIASES) || null,
        complement: pickField(row, headerIndex, COMPLEMENT_ALIASES) || null,
        district: pickField(row, headerIndex, DISTRICT_ALIASES) || null,
        city: pickField(row, headerIndex, CITY_ALIASES) || null,
        state: pickField(row, headerIndex, STATE_ALIASES) || null,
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
      entity: "customers",
      description: `Importação de clientes: ${summary.imported} importados, ${summary.errors.length} com erro.`,
    })

    return Ok(summary)
  }
}
