import { supabase } from "@/infra/supabase/client"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import type { Database, Json } from "@/infra/supabase/database.types"
import { Err, Ok, type Result } from "@/lib/result"

/**
 * Invoca uma função RPC do Supabase e converte a resposta para o padrão
 * `Result`. Todas as funções da Fase 2 recebem `p_payload jsonb`.
 */
export async function callRpc<Data>(
  functionName: keyof Database["public"]["Functions"],
  payload: Json,
): Promise<Result<Data>> {
  const { data, error } = await supabase.rpc(functionName, { p_payload: payload })

  if (error) {
    return Err(getSupabaseErrorMessage(error))
  }

  return Ok(data as Data)
}
