import * as React from "react"

import { GetCompanySettingsUseCase } from "@/modules/settings/use-cases/get-company-settings"
import { UpdateCompanySettingsUseCase } from "@/modules/settings/use-cases/update-company-settings"
import { UploadCompanyLogoUseCase } from "@/modules/settings/use-cases/upload-company-logo"
import type {
  CompanySettings,
  CompanySettingsInput,
} from "@/modules/settings/schemas/company-settings"

export function useCompanySettings() {
  const getUseCase = React.useMemo(() => new GetCompanySettingsUseCase(), [])
  const updateUseCase = React.useMemo(
    () => new UpdateCompanySettingsUseCase(),
    [],
  )
  const uploadUseCase = React.useMemo(
    () => new UploadCompanyLogoUseCase(),
    [],
  )

  const [settings, setSettings] = React.useState<CompanySettings | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)

  const requestIdRef = React.useRef(0)

  const load = React.useCallback(async () => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    const result = await getUseCase.execute()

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
  }, [getUseCase])

  React.useEffect(() => {
    void load()
  }, [load])

  const save = React.useCallback(
    async (input: CompanySettingsInput) => {
      setSaving(true)
      const result = await updateUseCase.execute(input)
      setSaving(false)

      if (!result.error) {
        setSettings(result.data)
      }

      return result
    },
    [updateUseCase],
  )

  const uploadLogo = React.useCallback(
    async (file: File) => uploadUseCase.execute(file),
    [uploadUseCase],
  )

  return { settings, loading, error, saving, save, uploadLogo, reload: load }
}
