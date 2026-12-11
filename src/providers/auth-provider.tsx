import * as React from "react"

import type { Result } from "@/lib/result"
import { AuthRepository } from "@/modules/auth/repositories/auth-repository"
import { GetCurrentUserUseCase } from "@/modules/auth/use-cases/get-current-user"
import { SignInUseCase } from "@/modules/auth/use-cases/sign-in"
import { SignOutUseCase } from "@/modules/auth/use-cases/sign-out"
import type { SignInDto } from "@/modules/auth/schemas/sign-in"
import type { AuthUser } from "@/modules/auth/schemas/user"

export type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  signIn: (dto: SignInDto) => Promise<Result<AuthUser>>
  signOut: () => Promise<Result<void>>
}

export const AuthContext = React.createContext<AuthContextValue | null>(null)

type AuthProviderProps = {
  children: React.ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const authRepository = React.useMemo(() => new AuthRepository(), [])
  const [user, setUser] = React.useState<AuthUser | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let active = true
    const getCurrentUserUseCase = new GetCurrentUserUseCase(authRepository)

    getCurrentUserUseCase.execute().then((result) => {
      if (!active) {
        return
      }

      if (!result.error) {
        setUser(result.data)
      }

      setLoading(false)
    })

    const unsubscribe = authRepository.onAuthStateChange((nextUser) => {
      if (!active) {
        return
      }

      setUser(nextUser)
      setLoading(false)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [authRepository])

  const signIn = React.useCallback(
    (dto: SignInDto) => new SignInUseCase(authRepository).execute(dto),
    [authRepository],
  )

  const signOut = React.useCallback(
    () => new SignOutUseCase(authRepository).execute(),
    [authRepository],
  )

  const value = React.useMemo<AuthContextValue>(
    () => ({ user, loading, signIn, signOut }),
    [user, loading, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
