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
 * Converte um número em texto com vírgula decimal, sem zeros à direita,
 * para preencher inputs. Zero é representado como string vazia.
 */
export function formatDecimalInput(value: number): string {
  if (!Number.isFinite(value) || value === 0) {
    return ""
  }

  return value.toString().replace(".", ",")
}
