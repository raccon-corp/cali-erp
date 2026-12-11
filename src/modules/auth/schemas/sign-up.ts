import { z } from "zod"

import { resultSchema } from "@/lib/result"
import { authUserSchema } from "@/modules/auth/schemas/user"

export const signUpSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, "Informe o nome.")
      .max(80, "O nome deve ter no máximo 80 caracteres."),
    lastName: z
      .string()
      .trim()
      .min(1, "Informe o sobrenome.")
      .max(80, "O sobrenome deve ter no máximo 80 caracteres."),
    email: z.email("Informe um e-mail válido"),
    password: z
      .string()
      .min(8, "A senha deve ter no mínimo 8 caracteres.")
      .max(72, "A senha deve ter no máximo 72 caracteres."),
    passwordConfirmation: z.string().min(1, "Confirme a senha."),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "As senhas não conferem.",
    path: ["passwordConfirmation"],
  })

export type SignUpDto = z.infer<typeof signUpSchema>

export const signUpResultSchema = resultSchema(authUserSchema.nullable())

export type SignUpResult = z.infer<typeof signUpResultSchema>
