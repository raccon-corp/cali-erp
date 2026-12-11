import * as React from "react"
import { useParams } from "react-router-dom"

import { useSignUp } from "@/modules/auth/hooks/use-sign-up"
import { Alert, AlertDescription, AlertTitle } from "@/view/components/ui/alert"
import { Button } from "@/view/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/view/components/ui/card"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/view/components/ui/field"
import { Input } from "@/view/components/ui/input"
import { Spinner } from "@/view/components/ui/spinner"

type AccessStateProps = {
  title: string
  description: string
}

function AccessState({ title, description }: AccessStateProps) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}

export function SignUp() {
  const { token } = useParams<{ token: string }>()
  const {
    status,
    values,
    fieldErrors,
    formError,
    submitting,
    setField,
    submit,
  } = useSignUp(token)

  if (status === "suspended") {
    return (
      <AccessState
        title="Cadastro suspenso"
        description="O cadastro de novos usuários está desabilitado neste momento."
      />
    )
  }

  if (status === "not-found") {
    return (
      <AccessState
        title="Página não encontrada"
        description="O endereço informado não existe."
      />
    )
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="mb-2 flex items-center gap-2">
            <img
              src="/icon.png"
              alt="CALIMAN"
              className="size-8 rounded-md"
            />
            <span className="font-semibold">CALIMAN</span>
          </div>
          <CardTitle>Cadastro de usuário</CardTitle>
          <CardDescription>
            Cadastre o usuário inicial do ERP. Este formulário será suspenso
            após a configuração.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} noValidate>
            <FieldGroup className="gap-4">
              {formError && (
                <Alert variant="destructive">
                  <AlertTitle>Falha ao cadastrar</AlertTitle>
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(fieldErrors.firstName)}>
                  <FieldLabel htmlFor="firstName">Nome</FieldLabel>
                  <Input
                    id="firstName"
                    type="text"
                    autoComplete="given-name"
                    value={values.firstName}
                    aria-invalid={Boolean(fieldErrors.firstName)}
                    onChange={(event) =>
                      setField("firstName", event.target.value)
                    }
                  />
                  <FieldError>{fieldErrors.firstName}</FieldError>
                </Field>

                <Field data-invalid={Boolean(fieldErrors.lastName)}>
                  <FieldLabel htmlFor="lastName">Sobrenome</FieldLabel>
                  <Input
                    id="lastName"
                    type="text"
                    autoComplete="family-name"
                    value={values.lastName}
                    aria-invalid={Boolean(fieldErrors.lastName)}
                    onChange={(event) =>
                      setField("lastName", event.target.value)
                    }
                  />
                  <FieldError>{fieldErrors.lastName}</FieldError>
                </Field>
              </div>

              <Field data-invalid={Boolean(fieldErrors.email)}>
                <FieldLabel htmlFor="email">E-mail</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="nome@caliman.com.br"
                  value={values.email}
                  aria-invalid={Boolean(fieldErrors.email)}
                  onChange={(event) => setField("email", event.target.value)}
                />
                <FieldError>{fieldErrors.email}</FieldError>
              </Field>

              <Field data-invalid={Boolean(fieldErrors.password)}>
                <FieldLabel htmlFor="password">Senha</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  value={values.password}
                  aria-invalid={Boolean(fieldErrors.password)}
                  onChange={(event) =>
                    setField("password", event.target.value)
                  }
                />
                <FieldError>{fieldErrors.password}</FieldError>
              </Field>

              <Field
                data-invalid={Boolean(fieldErrors.passwordConfirmation)}
              >
                <FieldLabel htmlFor="passwordConfirmation">
                  Confirmar senha
                </FieldLabel>
                <Input
                  id="passwordConfirmation"
                  type="password"
                  autoComplete="new-password"
                  value={values.passwordConfirmation}
                  aria-invalid={Boolean(fieldErrors.passwordConfirmation)}
                  onChange={(event) =>
                    setField("passwordConfirmation", event.target.value)
                  }
                />
                <FieldError>{fieldErrors.passwordConfirmation}</FieldError>
              </Field>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Spinner data-icon="inline-start" />
                    Cadastrando...
                  </>
                ) : (
                  "Cadastrar usuário"
                )}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
