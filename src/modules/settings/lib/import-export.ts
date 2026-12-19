import * as XLSX from "xlsx"

export type SpreadsheetRow = Record<string, string>

export type ExportFormat = "xlsx" | "csv"

export type ExportRow = Record<string, string | number | boolean | null>

/**
 * Normaliza um cabeçalho de planilha para facilitar o mapeamento:
 * minúsculas, sem acentos, espaços viram `_` e apenas alfanumérico.
 */
export function normalizeHeader(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
}

/** Constrói um índice `cabeçalho normalizado -> cabeçalho original`. */
export function buildHeaderIndex(row: SpreadsheetRow): Map<string, string> {
  const index = new Map<string, string>()

  for (const key of Object.keys(row)) {
    index.set(normalizeHeader(key), key)
  }

  return index
}

/** Retorna o primeiro valor não vazio entre os apelidos de coluna. */
export function pickField(
  row: SpreadsheetRow,
  index: Map<string, string>,
  aliases: string[],
): string {
  for (const alias of aliases) {
    const key = index.get(alias)

    if (key) {
      const value = row[key]

      if (value) {
        return value
      }
    }
  }

  return ""
}

/**
 * Lê a primeira planilha de um arquivo XLSX/CSV e devolve as linhas como
 * objetos `{ cabeçalho: valor }` (valores sempre em texto).
 */
export function parseSpreadsheetFile(file: File): Promise<SpreadsheetRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onerror = () => reject(new Error("Não foi possível ler o arquivo."))
    reader.onload = () => {
      try {
        const data = new Uint8Array(reader.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: "array" })
        const firstSheetName = workbook.SheetNames[0]

        if (!firstSheetName) {
          reject(new Error("O arquivo não contém planilhas."))
          return
        }

        const sheet = workbook.Sheets[firstSheetName]
        const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
          defval: "",
        })

        const rows = raw.map((row) => {
          const out: SpreadsheetRow = {}

          for (const [key, value] of Object.entries(row)) {
            out[key] = value == null ? "" : String(value).trim()
          }

          return out
        })

        resolve(rows)
      } catch {
        reject(new Error("Arquivo inválido. Envie um XLSX ou CSV."))
      }
    }

    reader.readAsArrayBuffer(file)
  })
}

/** Gera e baixa um arquivo XLSX ou CSV a partir das linhas informadas. */
export function exportSpreadsheetFile(
  rows: ExportRow[],
  filename: string,
  format: ExportFormat,
): void {
  const sheet = XLSX.utils.json_to_sheet(rows)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, sheet, "dados")

  if (format === "csv") {
    XLSX.writeFile(workbook, `${filename}.csv`, { bookType: "csv" })
    return
  }

  XLSX.writeFile(workbook, `${filename}.xlsx`)
}
