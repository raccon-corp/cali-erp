const EAN13_LENGTH = 13

/**
 * Calcula o dígito verificador de um EAN-13 a partir dos 12 primeiros dígitos.
 */
export function ean13CheckDigit(digits12: string): string {
  if (!/^\d{12}$/.test(digits12)) {
    return ""
  }

  let sum = 0

  for (let index = 0; index < EAN13_LENGTH - 1; index++) {
    const digit = Number(digits12[index])
    // posições ímpares (contando da esquerda, índice 0, 2, ...) pesam 1
    // posições pares (índice 1, 3, ...) pesam 3
    sum += index % 2 === 0 ? digit : digit * 3
  }

  const checkDigit = (10 - (sum % 10)) % 10

  return String(checkDigit)
}

/**
 * Verifica se um código EAN-13 é válido (13 dígitos e dígito verificador correto).
 */
export function isValidEan13(code: string): boolean {
  if (!/^\d{13}$/.test(code)) {
    return false
  }

  const digits = code.slice(0, 12)
  const check = code.slice(12)

  return ean13CheckDigit(digits) === check
}

/**
 * Gera um EAN-13 válido com prefixo interno `200`.
 */
export function generateEan13(): string {
  let suffix = ""

  for (let index = 0; index < 9; index++) {
    suffix += String(Math.floor(Math.random() * 10))
  }

  const digits12 = `200${suffix}`

  return `${digits12}${ean13CheckDigit(digits12)}`
}
