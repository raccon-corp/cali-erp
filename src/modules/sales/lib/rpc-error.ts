import type { PostgrestError } from "@supabase/supabase-js"

import { getSupabaseErrorMessage } from "@/infra/supabase/errors"

/**
 * Traduz o erro de uma RPC do Supabase para uma mensagem amigável.
 * Quando a função lança `raise exception` (código P0001), preserva o texto
 * original da exceção — essencial para regras como "Estoque insuficiente".
 */
export function rpcErrorMessage(
  error: PostgrestError | null,
  fallback = "Não foi possível concluir a operação. Tente novamente.",
): string {
  if (!error) {
    return fallback
  }

  if (error.code === "P0001" && error.message.trim()) {
    return error.message
  }

  return getSupabaseErrorMessage(error, fallback)
}
