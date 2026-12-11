import { z } from "zod"

import { resultSchema } from "@/lib/result"
import { authUserSchema } from "@/modules/auth/schemas/user"

export const signInSchema = z.object({
  email: z.email("Informe um e-mail válido"),
  password: z.string().min(1, "Informe a senha"),
})

export type SignInDto = z.infer<typeof signInSchema>

export const signInResultSchema = resultSchema(authUserSchema)

export type SignInResult = z.infer<typeof signInResultSchema>
