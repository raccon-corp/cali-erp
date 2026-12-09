import { Err, Ok, type Result } from "@/lib/result"
import { AuthRepository } from "@/modules/auth/repositories/auth-repository"

export class SignOutUseCase {
  private readonly authRepository: AuthRepository

  constructor(authRepository: AuthRepository = new AuthRepository()) {
    this.authRepository = authRepository
  }

  async execute(): Promise<Result<void>> {
    const { error } = await this.authRepository.signOut()

    if (error) {
      return Err(error.message)
    }

    return Ok(undefined)
  }
}
