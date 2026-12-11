import * as React from "react"

import { Input } from "@/components/ui/input"

type IntegerInputProps = Omit<
  React.ComponentProps<"input">,
  "value" | "onChange" | "type"
> & {
  value: string
  onValueChange: (value: string) => void
}

/**
 * Input para valores unitários (sem casas decimais).
 * Usa `type="number"` e sinaliza em destructive valores negativos,
 * decimais ou não numéricos aceitos pelo navegador.
 */
function IntegerInput({
  value,
  onValueChange,
  onBlur,
  "aria-invalid": ariaInvalid,
  ...props
}: IntegerInputProps) {
  const [invalidAttempt, setInvalidAttempt] = React.useState(false)

  const valueInvalid = value !== "" && !/^\d+$/.test(value)
  const invalid = invalidAttempt || valueInvalid || Boolean(ariaInvalid)

  return (
    <Input
      {...props}
      type="number"
      inputMode="numeric"
      min={0}
      step={1}
      value={value}
      onChange={(event) => {
        const nextValue = event.target.value
        const badInput = event.currentTarget.validity.badInput
        const invalidNumber = nextValue !== "" && !/^\d+$/.test(nextValue)

        setInvalidAttempt(badInput || invalidNumber)
        onValueChange(nextValue)
      }}
      onBlur={(event) => {
        setInvalidAttempt(false)
        onBlur?.(event)
      }}
      aria-invalid={invalid || undefined}
    />
  )
}

export { IntegerInput }
export type { IntegerInputProps }
