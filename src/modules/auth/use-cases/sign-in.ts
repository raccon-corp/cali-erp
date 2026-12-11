import { Err, Ok, type Result } from "@/lib/result"
import { AuthRepository } from "@/modules/auth/repositories/auth-repository"
import {
  signInSchema,
  type SignInDto,
} from "@/modules/auth/schemas/sign-in"
import type { AuthUser } from "@/modules/auth/schemas/user"

export class SignInUseCase {
  private readonly authRepository: AuthRepository

  constructor(authRepository: AuthRepository = new AuthRepository()) {
    this.authRepository = authRepository
  }

  async execute(dto: SignInDto): Promise<Result<AuthUser>> {
    const parsedDto = signInSchema.safeParse(dto)

    if (!parsedDto.success) {
      return Err(
        parsedDto.error.issues[0]?.message ?? "Dados de acesso inválidos.",
      )
    }

    const { data, error } = await this.authRepository.signIn(
      parsedDto.data.email,
      parsedDto.data.password,
    )

    if (error) {
      return Err(error.message)
    }

    if (!data) {
      return Err("Não foi possível autenticar. Verifique o e-mail e a senha.")
    }

    return Ok(data)
  }
}
