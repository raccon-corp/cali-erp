import type { AuthError, User } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { AuthUser } from "@/modules/auth/schemas/user"

export type AuthResult<Data> = {
  data: Data
  error: AuthError | null
}

function toAuthUser(user: User | null): AuthUser | null {
  if (!user) {
    return null
  }

  const metadata = user.user_metadata as Record<string, unknown>
  const name = typeof metadata.name === "string" ? metadata.name : null
  const avatarUrl =
    typeof metadata.avatar_url === "string" ? metadata.avatar_url : null

  return {
    id: user.id,
    email: user.email ?? "",
    name: name ?? user.email ?? "Usuário",
    avatarUrl,
  }
}

export class AuthRepository {
  async signIn(
    email: string,
    password: string,
  ): Promise<AuthResult<AuthUser | null>> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    return { data: toAuthUser(data.user), error }
  }

  async signUp(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
  ): Promise<AuthResult<AuthUser | null>> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: `${firstName} ${lastName}`.trim(),
          given_name: firstName,
          family_name: lastName,
        },
      },
    })

    return { data: toAuthUser(data.user), error }
  }

  async signOut(): Promise<AuthResult<void>> {
    const { error } = await supabase.auth.signOut()

    return { data: undefined, error }
  }

  async getCurrentUser(): Promise<AuthResult<AuthUser | null>> {
    const { data, error } = await supabase.auth.getSession()

    return { data: toAuthUser(data.session?.user ?? null), error }
  }

  onAuthStateChange(callback: (user: AuthUser | null) => void): () => void {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      callback(toAuthUser(session?.user ?? null))
    })

    return () => data.subscription.unsubscribe()
  }
}
