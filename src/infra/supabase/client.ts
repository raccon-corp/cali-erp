import { createClient } from "@supabase/supabase-js"

import { env } from "@/infra/env"
import type { Database } from "@/infra/supabase/database.types"

export const supabase = createClient<Database>(
  env.VITE_SUPABASE_URL,
  env.VITE_SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: "cali-erp-auth",
    },
  },
)
