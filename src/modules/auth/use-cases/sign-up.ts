import { Err, Ok, type Result } from "@/lib/result"
import { AuthRepository } from "@/modules/auth/repositories/auth-repository"
import {
  signUpSchema,
  type SignUpDto,
} from "@/modules/auth/schemas/sign-up"
import type { AuthUser } from "@/modules/auth/schemas/user"

export class SignUpUseCase {
  private readonly authRepository: AuthRepository

  constructor(authRepository: AuthRepository = new AuthRepository()) {
    this.authRepository = authRepository
  }

  async execute(dto: SignUpDto): Promise<Result<AuthUser | null>> {
    const parsedDto = signUpSchema.safeParse(dto)

    if (!parsedDto.success) {
      return Err(
        parsedDto.error.issues[0]?.message ?? "Dados de cadastro inválidos.",
      )
    }

    const { data, error } = await this.authRepository.signUp(
      parsedDto.data.email,
      parsedDto.data.password,
      parsedDto.data.firstName,
      parsedDto.data.lastName,
    )

    if (error) {
      return Err(error.message)
    }

    return Ok(data)
  }
}
