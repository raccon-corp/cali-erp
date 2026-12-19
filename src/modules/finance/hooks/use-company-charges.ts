import * as React from "react"

import { supabase } from "@/infra/supabase/client"

export type ChargesSettings = {
  interestPercentMonth: number
  finePercent: number
  graceDays: number
}

const DEFAULT_SETTINGS: ChargesSettings = {
  interestPercentMonth: 0,
  finePercent: 0,
  graceDays: 0,
}

/**
 * Carrega os percentuais de juros/multa e carência das configurações da
 * empresa (company_settings) para o preview de encargos.
 */
export function useCompanyCharges(): ChargesSettings {
  const [settings, setSettings] = React.useState<ChargesSettings>(DEFAULT_SETTINGS)

  React.useEffect(() => {
    let active = true

    supabase
      .from("company_settings")
      .select("interest_percent_month, fine_percent, grace_days")
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (!active || !data) {
          return
        }

        setSettings({
          interestPercentMonth: data.interest_percent_month,
          finePercent: data.fine_percent,
          graceDays: data.grace_days,
        })
      })

    return () => {
      active = false
    }
  }, [])

  return settings
}
