import { supabase } from "@/infra/supabase/client"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import type { Json } from "@/infra/supabase/database.types"
import { Err, Ok, type Result } from "@/lib/result"

export type RegisterActivityInput = {
  action: string
  module: string
  entity: string
  entityId?: string | null
  description?: string | null
  metadata?: Json | null
  userId?: string | null
}

/**
 * Registra uma atividade de auditoria (RN-026). Nunca lança erro: falhas de
 * auditoria são silenciosas para não interromper a operação principal.
 */
export async function registerActivity(
  input: RegisterActivityInput,
): Promise<Result<null>> {
  try {
    const actor = input.userId ? { id: input.userId } : await getCurrentActor()

    const { error } = await supabase.from("activity_logs").insert({
      user_id: actor?.id ?? null,
      action: input.action,
      module: input.module,
      entity: input.entity,
      entity_id: input.entityId ?? null,
      description: input.description ?? null,
      metadata: input.metadata ?? null,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(null)
  } catch {
    return Ok(null)
  }
}
