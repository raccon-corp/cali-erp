import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { PricingSettings } from "@/modules/pricing/schemas/pricing-settings"

export class PricingSettingsRepository {
  async get(): Promise<{
    data: PricingSettings | null
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("pricing_settings")
      .select("*")
      .eq("id", true)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return {
      data: {
        minMarginPercent: data.min_margin_percent,
        updatedAt: data.updated_at,
      },
      error: null,
    }
  }

  async update(input: {
    minMarginPercent: number
    updatedBy: string | null
  }): Promise<{
    data: PricingSettings | null
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("pricing_settings")
      .update({
        min_margin_percent: input.minMarginPercent,
        updated_by: input.updatedBy,
      })
      .eq("id", true)
      .select("*")
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return {
      data: {
        minMarginPercent: data.min_margin_percent,
        updatedAt: data.updated_at,
      },
      error: null,
    }
  }
}
