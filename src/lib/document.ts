/**
 * Utilidades de formatação e validação de documentos brasileiros.
 */

export function onlyDigits(value: string | null | undefined): string {
  return (value ?? "").replace(/\D/g, "")
}

export function formatCpfCnpj(value: string | null | undefined): string {
  const digits = onlyDigits(value)

  if (digits.length === 11) {
    return digits.replace(
      /^(\d{3})(\d{3})(\d{3})(\d{2})$/,
      "$1.$2.$3-$4",
    )
  }

  if (digits.length === 14) {
    return digits.replace(
      /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
      "$1.$2.$3/$4-$5",
    )
  }

  return digits
}

export function formatPhone(value: string | null | undefined): string {
  const digits = onlyDigits(value)

  if (digits.length === 11) {
    return digits.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3")
  }

  if (digits.length === 10) {
    return digits.replace(/^(\d{2})(\d{4})(\d{4})$/, "($1) $2-$3")
  }

  return digits
}

export function formatCep(value: string | null | undefined): string {
  const digits = onlyDigits(value)

  if (digits.length === 8) {
    return digits.replace(/^(\d{5})(\d{3})$/, "$1-$2")
  }

  return digits
}

export function isValidDocument(value: string | null | undefined): boolean {
  const digits = onlyDigits(value)
  return digits.length === 11 || digits.length === 14
}
