import * as React from "react"
import { useNavigate } from "react-router-dom"

import { SignUpUseCase } from "@/modules/auth/use-cases/sign-up"
import {
  ValidateSignUpAccessUseCase,
  type SignUpAccessStatus,
} from "@/modules/auth/use-cases/validate-sign-up-access"
import { signUpSchema, type SignUpDto } from "@/modules/auth/schemas/sign-up"

export type SignUpField = keyof SignUpDto

export type SignUpFieldErrors = Partial<Record<SignUpField, string>>

const EMPTY_VALUES: SignUpDto = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  passwordConfirmation: "",
}

export function useSignUp(token: string | undefined) {
  const navigate = useNavigate()

  const status = React.useMemo<SignUpAccessStatus>(() => {
    const result = new ValidateSignUpAccessUseCase().execute({ token })

    return result.error ? "not-found" : result.data.status
  }, [token])

  const [values, setValues] = React.useState<SignUpDto>(EMPTY_VALUES)
  const [fieldErrors, setFieldErrors] = React.useState<SignUpFieldErrors>({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  const setField = React.useCallback((field: SignUpField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
  }, [])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    setFieldErrors({})

    const parsedDto = signUpSchema.safeParse(values)

    if (!parsedDto.success) {
      const errors: SignUpFieldErrors = {}

      for (const issue of parsedDto.error.issues) {
        const field = issue.path[0]

        if (typeof field === "string" && field in EMPTY_VALUES) {
          errors[field as SignUpField] = issue.message
        }
      }

      setFieldErrors(errors)
      return
    }

    setSubmitting(true)
    const result = await new SignUpUseCase().execute(parsedDto.data)
    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return
    }

    navigate("/login", {
      replace: true,
      state: { message: "Conta criada com sucesso. Faça login para continuar." },
    })
  }

  return {
    status,
    values,
    fieldErrors,
    formError,
    submitting,
    setField,
    submit,
  }
}
