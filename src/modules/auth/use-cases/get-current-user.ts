import { Err, Ok, type Result } from "@/lib/result"
import { AuthRepository } from "@/modules/auth/repositories/auth-repository"
import type { AuthUser } from "@/modules/auth/schemas/user"

export class GetCurrentUserUseCase {
  private readonly authRepository: AuthRepository

  constructor(authRepository: AuthRepository = new AuthRepository()) {
    this.authRepository = authRepository
  }

  async execute(): Promise<Result<AuthUser | null>> {
    const { data, error } = await this.authRepository.getCurrentUser()

    if (error) {
      return Err(error.message)
    }

    return Ok(data)
  }
}
