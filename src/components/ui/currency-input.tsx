import * as React from "react"
import { cn } from "cn"

import {
  currencyDigitsToDecimal,
  decimalToCurrencyDigits,
  formatCurrencyDigits,
} from "@/lib/parse-decimal"
import { Input } from "@/components/ui/input"

const MAX_DIGITS = 15

type CurrencyInputProps = Omit<
  React.ComponentProps<"input">,
  "value" | "onChange" | "type"
> & {
  value: string
  onValueChange: (value: string) => void
}

/**
 * Input monetário com máscara de centavos e prefixo "R$".
 * O valor exposto é um decimal com vírgula, ex.: "1234,56".
 */
function CurrencyInput({
  value,
  onValueChange,
  className,
  onBlur,
  "aria-invalid": ariaInvalid,
  ...props
}: CurrencyInputProps) {
  const [invalidAttempt, setInvalidAttempt] = React.useState(false)

  const digits = decimalToCurrencyDigits(value)
  const displayValue = formatCurrencyDigits(digits)
  const invalid = invalidAttempt || Boolean(ariaInvalid)

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = event.target.value

    setInvalidAttempt(/[^\d.,\s]/.test(rawValue))

    const nextDigits = rawValue.replace(/\D/g, "").slice(0, MAX_DIGITS)
    onValueChange(currencyDigitsToDecimal(nextDigits))
  }

  return (
    <div className="relative w-full">
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-base md:text-sm",
          invalid ? "text-destructive" : "text-muted-foreground",
        )}
      >
        R$
      </span>
      <Input
        {...props}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={displayValue}
        onChange={handleChange}
        onBlur={(event) => {
          setInvalidAttempt(false)
          onBlur?.(event)
        }}
        aria-invalid={invalid || undefined}
        className={cn("pl-9", className)}
      />
    </div>
  )
}

export { CurrencyInput }
export type { CurrencyInputProps }
