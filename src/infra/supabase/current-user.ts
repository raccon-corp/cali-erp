import { supabase } from "@/infra/supabase/client"

export type CurrentActor = {
  id: string
  label: string
}

export async function getCurrentActor(): Promise<CurrentActor | null> {
  const { data, error } = await supabase.auth.getUser()

  if (error || !data.user) {
    return null
  }

  const metadata = data.user.user_metadata as Record<string, unknown>
  const name = typeof metadata.name === "string" ? metadata.name : null

  return {
    id: data.user.id,
    label: name ?? data.user.email ?? data.user.id,
  }
}
