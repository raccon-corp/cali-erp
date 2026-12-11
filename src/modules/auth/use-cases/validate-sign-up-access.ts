import { env } from "@/infra/env"
import { Ok, type Result } from "@/lib/result"

export type SignUpAccessStatus = "allowed" | "suspended" | "not-found"

export type ValidateSignUpAccessDto = {
  token?: string
}

export class ValidateSignUpAccessUseCase {
  execute({
    token,
  }: ValidateSignUpAccessDto): Result<{ status: SignUpAccessStatus }> {
    if (!env.VITE_SIGN_UP_ENABLED) {
      return Ok({ status: "suspended" })
    }

    if (!env.VITE_SIGN_UP_TOKEN || token !== env.VITE_SIGN_UP_TOKEN) {
      return Ok({ status: "not-found" })
    }

    return Ok({ status: "allowed" })
  }
}
