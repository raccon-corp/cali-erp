import * as React from "react"

import { Input } from "@/components/ui/input"

type DecimalInputProps = Omit<
  React.ComponentProps<"input">,
  "value" | "onChange" | "type"
> & {
  value: string
  onValueChange: (value: string) => void
  maxDecimals?: number
}

/**
 * Input decimal com vírgula, sem símbolo de moeda.
 * Sinaliza em destructive caracteres inválidos, separadores duplicados
 * ou quantidade de casas decimais acima do limite.
 */
function DecimalInput({
  value,
  onValueChange,
  maxDecimals = 3,
  onBlur,
  "aria-invalid": ariaInvalid,
  ...props
}: DecimalInputProps) {
  const [invalidAttempt, setInvalidAttempt] = React.useState(false)

  const invalid = invalidAttempt || Boolean(ariaInvalid)

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = event.target.value
    const normalized = rawValue.replace(/\./g, ",")
    const sanitized = normalized.replace(/[^\d,]/g, "")
    const parts = sanitized.split(",")
    const fraction = parts.slice(1).join("")

    const hasInvalidChar = /[^\d.,]/.test(rawValue)
    const hasMultipleSeparators = parts.length > 2
    const exceedsDecimals = fraction.length > maxDecimals

    if (hasInvalidChar || hasMultipleSeparators || exceedsDecimals) {
      setInvalidAttempt(true)
    }

    const integerPart = parts[0] ?? ""
    const fractionPart = fraction.slice(0, maxDecimals)

    onValueChange(
      parts.length > 1 ? `${integerPart},${fractionPart}` : integerPart,
    )
  }

  return (
    <Input
      {...props}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={value}
      onChange={handleChange}
      onBlur={(event) => {
        setInvalidAttempt(false)

        if (value.endsWith(",")) {
          onValueChange(value.slice(0, -1))
        }

        onBlur?.(event)
      }}
      aria-invalid={invalid || undefined}
    />
  )
}

export { DecimalInput }
export type { DecimalInputProps }
