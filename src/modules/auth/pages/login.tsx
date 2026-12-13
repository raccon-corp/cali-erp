import * as React from "react"
import { Navigate, useLocation, useNavigate } from "react-router-dom"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useAuth } from "@/hooks/use-auth"
import { assetUrl } from "@/lib/asset-url"
import { signInSchema } from "@/modules/auth/schemas/sign-in"

type FieldErrors = Partial<Record<"email" | "password", string>>

type LoginLocationState = {
  from?: {
    pathname?: string
  }
  message?: string
}

export function Login() {
  const { user, loading, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  const from =
    (location.state as LoginLocationState | null)?.from?.pathname ?? "/"
  const successMessage =
    (location.state as LoginLocationState | null)?.message ?? null

  if (!loading && user) {
    return <Navigate to={from} replace />
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    setFieldErrors({})

    const parsedDto = signInSchema.safeParse({ email, password })

    if (!parsedDto.success) {
      const errors: FieldErrors = {}

      for (const issue of parsedDto.error.issues) {
        const field = String(issue.path[0])

        if (field === "email" || field === "password") {
          errors[field] = issue.message
        }
      }

      setFieldErrors(errors)
      return
    }

    setSubmitting(true)
    const result = await signIn(parsedDto.data)
    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return
    }

    navigate(from, { replace: true })
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <div className="mb-2 flex items-center gap-2">
            <img
              src={assetUrl("icon.png")}
              alt="CALIMAN"
              className="size-8 rounded-md"
            />
            <span className="font-semibold">CALIMAN</span>
          </div>
          <CardTitle>Acessar o ERP</CardTitle>
          <CardDescription>
            Entre com suas credenciais para continuar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} noValidate>
            <FieldGroup>
              {successMessage && (
                <Alert>
                  <AlertTitle>Cadastro concluído</AlertTitle>
                  <AlertDescription>{successMessage}</AlertDescription>
                </Alert>
              )}

              {formError && (
                <Alert variant="destructive">
                  <AlertTitle>Falha ao entrar</AlertTitle>
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              )}

              <Field data-invalid={Boolean(fieldErrors.email)}>
                <FieldLabel htmlFor="email">E-mail</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="nome@caliman.com.br"
                  value={email}
                  aria-invalid={Boolean(fieldErrors.email)}
                  onChange={(event) => setEmail(event.target.value)}
                />
                <FieldError>{fieldErrors.email}</FieldError>
              </Field>

              <Field data-invalid={Boolean(fieldErrors.password)}>
                <FieldLabel htmlFor="password">Senha</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  aria-invalid={Boolean(fieldErrors.password)}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <FieldError>{fieldErrors.password}</FieldError>
              </Field>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Spinner data-icon="inline-start" />
                    Entrando...
                  </>
                ) : (
                  "Entrar"
                )}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
