import { z } from "zod"

const envSchema = z.object({
  VITE_SUPABASE_URL: z
    .url("VITE_SUPABASE_URL deve ser uma URL válida (ex.: https://<ref>.supabase.co)"),
  VITE_SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .min(1, "VITE_SUPABASE_PUBLISHABLE_KEY não foi informada"),
  VITE_SIGN_UP_ENABLED: z
    .string()
    .optional()
    .transform((value) => value === "true"),
  VITE_SIGN_UP_TOKEN: z.string().optional(),
})

const parsedEnv = envSchema.safeParse(import.meta.env)

if (!parsedEnv.success) {
  const issues = parsedEnv.error.issues
    .map((issue) => `- ${issue.path.join(".")}: ${issue.message}`)
    .join("\n")

  throw new Error(
    `Variáveis de ambiente do Supabase inválidas:\n${issues}\n\n` +
      "Confira o arquivo .env na raiz do projeto (use .env.example como base).",
  )
}

export const env = parsedEnv.data
