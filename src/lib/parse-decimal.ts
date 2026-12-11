/**
 * Converte um texto digitado pelo usuário em um número decimal.
 * Aceita vírgula ou ponto como separador decimal ("12,50" → 12.5).
 * Quando ambos estão presentes, a vírgula é tratada como separador decimal
 * e o ponto como separador de milhar. String vazia resulta em 0.
 */
export function parseDecimalInput(value: string): number {
  const trimmed = value.trim()

  if (!trimmed) {
    return 0
  }

  const hasComma = trimmed.includes(",")
  const hasDot = trimmed.includes(".")

  let normalized = trimmed

  if (hasComma && hasDot) {
    normalized = trimmed.replace(/\./g, "").replace(",", ".")
  } else if (hasComma) {
    normalized = trimmed.replace(",", ".")
  }

  const parsed = Number.parseFloat(normalized)

  return Number.isFinite(parsed) ? parsed : 0
}

/**
 * Converte um texto em número decimal, retornando `null` quando o conteúdo
 * não é um número válido. Diferente de `parseDecimalInput`, não transforma
 * texto inválido em zero. Aceita o formato pt-BR ("1.234,56") e inteiros.
 * String vazia resulta em 0.
 */
export function parseDecimalInputStrict(value: string): number | null {
  const trimmed = value.trim()

  if (!trimmed) {
    return 0
  }

  const hasComma = trimmed.includes(",")
  const validPattern = /^-?(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?$/

  if (!validPattern.test(trimmed)) {
    return null
  }

  const normalized = hasComma
    ? trimmed.replace(/\./g, "").replace(",", ".")
    : trimmed.replace(/\./g, "")

  const parsed = Number(normalized)

  return Number.isFinite(parsed) ? parsed : null
}

/**
 * Converte um texto em número inteiro, retornando `null` quando o conteúdo
 * não é válido. String vazia resulta em 0.
 */
export function parseIntegerInputStrict(value: string): number | null {
  const trimmed = value.trim()

  if (!trimmed) {
    return 0
  }

  if (!/^-?\d+$/.test(trimmed)) {
    return null
  }

  const parsed = Number(trimmed)

  return Number.isSafeInteger(parsed) ? parsed : null
}

/**
 * Converte um número em texto com vírgula decimal, sem zeros à direita,
 * para preencher inputs. Zero é representado como string vazia.
 */
export function formatDecimalInput(value: number): string {
  if (!Number.isFinite(value) || value === 0) {
    return ""
  }

  return value.toString().replace(".", ",")
}

/**
 * Converte um número inteiro em texto para preencher inputs.
 * Zero é representado como string vazia.
 */
export function formatIntegerInput(value: number): string {
  if (!Number.isFinite(value) || value === 0) {
    return ""
  }

  return Math.trunc(value).toString()
}

/**
 * Extrai os dígitos de um valor decimal para alimentar a máscara monetária.
 * Ex.: "1.234,56" → "123456", "0" → "0", "" → "".
 */
export function decimalToCurrencyDigits(value: string): string {
  if (!value.trim()) {
    return ""
  }

  const parsed = parseDecimalInput(value)

  if (!Number.isFinite(parsed) || parsed < 0) {
    return ""
  }

  return Math.round(parsed * 100).toString()
}

/**
 * Converte um valor monetário em texto decimal com vírgula e no máximo
 * duas casas. Zero é representado como string vazia.
 */
export function formatCurrencyInput(value: number): string {
  if (!Number.isFinite(value) || value === 0) {
    return ""
  }

  return currencyDigitsToDecimal(Math.round(value * 100).toString())
}

/**
 * Converte os dígitos da máscara monetária em um decimal com vírgula e sem
 * separador de milhar. Ex.: "123456" → "1234,56", "5" → "0,05".
 */
export function currencyDigitsToDecimal(digits: string): string {
  const cleanDigits = digits.replace(/\D/g, "")

  if (!cleanDigits) {
    return ""
  }

  const padded = cleanDigits.padStart(3, "0")
  const integer = padded.slice(0, -2).replace(/^0+(?=\d)/, "")
  const fraction = padded.slice(-2).replace(/0+$/, "")

  return fraction ? `${integer},${fraction}` : integer
}

/**
 * Formata os dígitos da máscara monetária para exibição em pt-BR.
 * Ex.: "123456" → "1.234,56", "5" → "0,05".
 */
export function formatCurrencyDigits(digits: string): string {
  const cleanDigits = digits.replace(/\D/g, "")

  if (!cleanDigits) {
    return ""
  }

  const padded = cleanDigits.padStart(3, "0")
  const integer = padded.slice(0, -2)
  const fraction = padded.slice(-2)
  const groupedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ".")

  return `${groupedInteger},${fraction}`
}
