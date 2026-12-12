import * as React from "react"

import { GetPricingSettingsUseCase } from "@/modules/pricing/use-cases/get-pricing-settings"
import { UpdatePricingSettingsUseCase } from "@/modules/pricing/use-cases/update-pricing-settings"
import type {
  PricingSettings,
  PricingSettingsInput,
} from "@/modules/pricing/schemas/pricing-settings"

export function usePricingSettings() {
  const getPricingSettingsUseCase = React.useMemo(
    () => new GetPricingSettingsUseCase(),
    [],
  )
  const updatePricingSettingsUseCase = React.useMemo(
    () => new UpdatePricingSettingsUseCase(),
    [],
  )

  const [settings, setSettings] = React.useState<PricingSettings | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await getPricingSettingsUseCase.execute()

    if (requestId !== requestIdRef.current) {
      return
    }

    if (result.error) {
      setSettings(null)
      setError(result.message)
      setLoading(false)
      return
    }

    setSettings(result.data)
    setLoading(false)
  }, [getPricingSettingsUseCase])

  React.useEffect(() => {
    void load()
  }, [load])

  const save = React.useCallback(
    async (input: PricingSettingsInput) => {
      setSaving(true)
      const result = await updatePricingSettingsUseCase.execute(input)
      setSaving(false)

      if (!result.error) {
        setSettings(result.data)
      }

      return result
    },
    [updatePricingSettingsUseCase],
  )

  return { settings, loading, error, saving, save, reload: load }
}
